/* @refresh reload */
import { render } from '@solidjs/web'
import App from './App.tsx'
import { I18nProvider } from './i18n/index.tsx'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

const root = document.getElementById('root')

render(() => (
    <I18nProvider>
        <App />
    </I18nProvider>
), root!)
