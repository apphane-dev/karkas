import { clearStack } from '@reatom/core'
import { mount } from '@reatom/jsx'
import { createPage, Practice } from './pages/practice'
import './app/style.css'

clearStack()
const root = document.getElementById('root')
if (!root) throw new Error('Missing app root')
const { frame } = createPage(new URL(location.href).searchParams.get('mode'))
const { unmount } = frame.run(() => mount(root, <Practice />))
if (import.meta.hot) import.meta.hot.dispose(() => unmount())
