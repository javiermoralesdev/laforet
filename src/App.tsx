import { createRouter, type RouteSectionProps } from "@solidjs/router"
import { lazy, Loading } from "solid-js"
import './App.scss'

const Home = lazy(() => import("./pages/Home"))
const SignUpForm = lazy(() => import("./lib/SignUpForm"))
const Entry = lazy(() => import("./pages/Entry"))
const EditEntry = lazy(() => import("./pages/EditEntry"))
const Write = lazy(() => import("./pages/Write"))
const NotFound = lazy(() => import("./pages/NotFround"))

const Router = createRouter({
  routes: [
    { path: "/", component: Home },
    { path: "/signup", component: SignUpForm },
    { path: "/entry/:id", component: Entry },
    { path: "/edit/:id", component: EditEntry },
    { path: "/write", component: Write },
    { path: "*404", component: NotFound },
  ],
})

function RootLayout(props: RouteSectionProps) {
  return (
    <div class="appLayout">
      <main class="appMain">
        <Loading>{props.children}</Loading>
      </main>
      <footer class="appFooter">
        <p>
          <span class="appName">Laforet</span>
          <span class="appDivider">·</span>
          <span class="appVersion">v{__APP_VERSION__}</span>
        </p>
      </footer>
    </div>
  )
}

function App() {
  return (
    <Router>
      {(props) => <RootLayout {...props} />}
    </Router>
  )
}

export default App
