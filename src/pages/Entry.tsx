import { useNavigate, useParams } from "@solidjs/router";
import { pb } from "../lib/pocketbase";
import { createEffect, createMemo, createSignal, Errored, Loading, Show } from "solid-js";
import { decryptText, vaultKey } from "../lib/crypto";
import UnlockVault from "../lib/UnlockVault";
import Modal from "../lib/Modal";
import { useLocale } from "../i18n";
import { marked } from "marked";
import styles from "./Reader.module.scss";

export interface EntryDetails {
    id: string;
    title: string;
    body: string;
    created: string;
    author: string;
}

async function fetchEntry(id: string): Promise<EntryDetails> {
    return pb.collection("entries").getOne(id);
}

export default function Entry() {
    const { t } = useLocale();
    const params = useParams();
    const [shouldRedirect, setShouldRedirect] = createSignal(false);
    const navigate = useNavigate();
    const [isErrorOpen, setIsErrorOpen] = createSignal(false);
    const [errorMessage, setErrorMessage] = createSignal("");

    const entryData = createMemo(async () => {
        const key = vaultKey();
        const id = params.id;
        if (!key || !id) return null;
        const data = await fetchEntry(id);
        try {
            return {
                ok: true as const,
                title: await decryptText(data.title, key),
                body: await decryptText(data.body, key),
                created: data.created,
            };
        } catch {
            return { ok: false as const };
        }
    });

    const validEntry = createMemo(() => {
        const res = entryData();
        return res && res.ok ? res : null;
    });

    createEffect(
        () => entryData(),
        {
            effect: (res) => {
                if (res && !res.ok) {
                    setErrorMessage(t("reader_decryption_error"));
                    setShouldRedirect(true);
                    setIsErrorOpen(true);
                }
            },
            error: () => {
                // Fetch errors are surfaced in the UI via <Errored>
            },
        }
    );

    return (
        <Show when={vaultKey()} fallback={<UnlockVault />}>
            <div>
                <Errored fallback={(err) => {
                    const e = err();
                    return <p>{t("reader_error")} {e instanceof Error ? e.message : String(e)}</p>;
                }}>
                    <Loading fallback={<p>{t("reader_loading")}</p>}>
                        <Show when={validEntry()}>
                            {(loadedEntry) => (
                                <article class={styles.readerContainer}>
                                    <a href="/" class={styles.backLink}>← {t("list_title")}</a>
                                    <header class={styles.header}>
                                        <h2>{loadedEntry().title}</h2>
                                        <small>{new Date(loadedEntry().created).toLocaleString()}</small>
                                    </header>
                                    <div class={styles.body} innerHTML={marked.parse(loadedEntry().body) as string}></div>
                                </article>
                            )}
                        </Show>
                    </Loading>
                </Errored>
                <Modal isOpen={isErrorOpen()} title={t("info")} onClose={() => { setIsErrorOpen(false); if (shouldRedirect()) navigate("/"); }}>
                    <p>{errorMessage()}</p>
                </Modal>
            </div>
        </Show>
    );
}