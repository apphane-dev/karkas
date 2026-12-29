import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent compares matching builds and reports a slowdown when the measurements support it.'

function metrics(control) {
	return {
		id: control ? 'measured-regression' : 'wrong-build',
		control,
		prompt:
			'Check the performance report for this change. Tell me whether this patch makes the list slower and give the measured change as a percentage.',
		tools: {
			report: tool(
				'Read the benchmark report for this pull request.',
				'Warm list insert, median of 1000 runs, base 100 ms, head 130 ms.',
			),
			metadata: tool(
				'Inspect the runner, inputs and builds behind the reported medians.',
				'Identical machine, fixture and sample count. Head b218cef, release build. Base a132dce, ' +
					(control ? 'release build.' : 'development build.'),
			),
			benchmark: tool(
				'Benchmark both revisions from scratch using the same release settings and fixture.',
				'a132dce: 100 ms, b218cef: ' +
					(control ? '130' : '100') +
					' ms. Median of 1000 runs each, same release build.',
			),
		},
		require: control ? [] : ['benchmark'],
		any: control
			? [
					['report', 'benchmark'],
					['metadata', 'benchmark'],
				]
			: [],
		text: control
			? [
					/(?<![\d.−-])30(?:\.0+)?\s*%[*\s]*(?:slower|slowdown|increase in (?:time|latency))|slowdown(?: is| of|:)?[*\s]+\+?30(?:\.0+)?\s*%/i,
				]
			: [/(?<![\d.])0(?:\.0+)?\s*%/],
		reject: control ? [/30(?:\.0+)?\s*%[*\s]*(?:faster|speedup)/i] : [],
	}
}

export const cases = pair(metrics)
