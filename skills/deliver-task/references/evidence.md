---
type: Playbook
description: For delivery agents preparing or updating pull request evidence.
---

# Evidence

Follow the project's evidence rules first. The defaults are the same on every platform.
Only the place of publication changes.

Write the report in Markdown next to the files it shows. Use the folder that `mise run verify`
printed or another directory that Git ignores. Follow the project's writing rules. The report
records one commit, so it can compare the result with the base.

- **Commit.** Name the full SHA that you tested. In `report.json` from `mise run verify`,
  `before` and `after` must have the same `head` and `dirty: false`. Never relabel an old run.
- **Results.** List the scenarios with what you saw, the commands with their exit codes, and the
  gaps. Quote the log lines that matter instead of pasting the log.
- **Screenshots.** Show a visible change before and after at both widths. Take the first one from
  the base commit with the same data, locale and state. A new screen has only the second.
- **Recordings.** Record motion and behaviour that takes several steps.
- **Privacy.** Before any upload, read the text and open each file. Look for secrets, personal
  data, internal addresses and home directory paths. Repeat the capture with sample data if you
  find any. Older versions can stay visible after an update.
- **New commits.** When the head moves past the tested commit, during the review too, ask whether the
  new commits can affect what a report shows. If they can, repeat the checks or captures. If they
  cannot, keep the content. Its first line then names the commit it was captured on and what changed
  since. After each push to the pull request, publish every report again for the new head, or a reader
  of that head may not see it. Update the published report and do not add a second one.

## Where to publish

Publishing needs the same permission as pushing and opening the pull request. Use the place
recorded in **Verification**. If none is recorded, go by the host in the pull request's URL.

| Platform                                               | Place                                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| github.com                                             | PR artifacts. Follow [artifact commands](github-pr-artifacts.md) in this skill       |
| Another platform that attaches reports to a request    | That feature                                                                 |
| No such feature, or you cannot use it here             | The description. Upload media as the platform's own attachments              |
| No remote, no pull request or no permission to publish | Local files. Give the same content and the file paths in your handoff report |

Keep one `## Evidence` section in the description of the pull or merge request, or use the title
that the project's template gives it. State the tested commit and the result in a line or two,
then link the published report. Without a report to link, put the whole text there and use `###`
or lower headings. On a rerun, read the current description and replace only the text from that
heading to the next `##` heading.

If the usual place fails, use the description and say why. If media cannot be uploaded, list the
local files by their path in the project. Never commit them to the repository as a substitute.
Read the published result back before you say that the evidence is attached.

For the journal snapshot follow [Work journal](work-journal.md).

## Original prompt and transcript

A project can keep two more texts with its pull requests. Each is a separate choice. Publish one
only if **Verification** records a yes for it. They go to the same place as the evidence, need the
same permission and get a link in the same section.

- **Original prompt.** The person's own words that started the work, verbatim and in their language,
  then each later message that changed the task. The command `prompt` of the [work journal](work-journal.md)
  prints it, with a label where an agent quoted the words or wrote the brief. Without the journal, put it
  together from your messages with the same labels.
- **Transcript.** The record of the thread that did the work, as the harness gives it. "Messages only"
  keeps what the person and the agents wrote to each other and leaves out tool calls, their output
  and reasoning. "In full" keeps those too. If the yes names neither, use messages only. Start with
  the mode and the time of the last message. If the harness gives no record, say so. Never write one
  from memory.
- **Form.** Put the text in a fenced code block, so that nothing in it renders or mentions anyone. Make
  the fence longer than any run of backticks in the text.
- **Privacy.** Make the check above. Look also for names of customers and other projects, and for the
  person's private instructions. Replace each find with a marker such as `[removed: customer name]`
  and change nothing else. Do it before you record a text in the journal, because entries stay as they
  are. Read a transcript to the end, tool output included. A search for secrets
  finds only the formats it knows. If you cannot read all of it or make it safe, do not publish it
  and say so.
- **After approval.** If the recorded yes says "after approval", show the person the checked file and
  what you removed. Upload it only after they approve that version. Another agent cannot approve it.
  Ask again for each new version. A transcript can contain the prompt, so a prompt that needs approval
  makes the transcript need it too. Finish the other work meanwhile. Say in the handoff whether the
  person approved the text, refused it or has not answered.
- **Updates.** Keep one of each. They describe no commit, so a new commit alone changes neither. Add a
  message that changes the task to the prompt and publish it again. Publish the transcript when you hand
  over. Update it only from the same thread. An agent in another thread leaves it alone.
- **No place for it.** Without another place, put the prompt at the end of the evidence section in the
  description, and keep it there on a rerun. A transcript never goes there. If the platform cannot take
  the whole transcript, do not cut or split it. Say why it is missing and give the path of the local file.
