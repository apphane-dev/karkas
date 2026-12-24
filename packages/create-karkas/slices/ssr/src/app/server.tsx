import { reatomContext } from '@reatom/react'
import { renderToString } from 'react-dom/server'
import { createPage, Practice } from '../pages/practice'

export function render(url: URL) {
	const { frame, initial } = createPage(url.searchParams.get('mode'))
	const html = renderToString(
		<reatomContext.Provider value={frame}>
			<Practice />
		</reatomContext.Provider>,
	)
	return `<div id="root" data-mode="${initial}">${html}</div>`
}
