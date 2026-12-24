import { http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'
import sample from './sample.json'

const worker = setupWorker(http.get('/api/questions.json', () => HttpResponse.json(sample)))
export const ready = worker.start({ onUnhandledFrame: 'bypass' })
if (import.meta.hot) import.meta.hot.dispose(() => worker.stop())
