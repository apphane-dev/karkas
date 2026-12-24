import { clearStack } from '@reatom/core'
import { reatomContext } from '@reatom/react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createPage, Practice } from './pages/practice'
import './app/style.css'

clearStack()
const root = document.getElementById('root')
if (!root) throw new Error('Missing app root')
const { frame } = createPage(root.dataset.mode ?? new URL(location.href).searchParams.get('mode'))
const page = (
	<reatomContext.Provider value={frame}>
		<Practice />
	</reatomContext.Provider>
)
const fromServer = root.dataset.mode !== undefined
const app = fromServer ? hydrateRoot(root, page) : createRoot(root)
if (!fromServer) app.render(page)
if (import.meta.hot) import.meta.hot.dispose(() => app.unmount())
