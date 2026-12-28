/** Takes the "Speaker notes" toggles out of a Notion page, with everything inside them. */
export function removeSpeakerNotes(source: string): string {
  const kept: string[] = []
  // How many toggles are open, starting from the one that holds the notes
  let depth = 0
  const lines = source.split('\n')
  lines.forEach((line, index) => {
    const isToggle = /^\s*<toggle[\s>]/.test(line)
    if (depth > 0 || (isToggle && lines[index + 1]?.trim().startsWith('Speaker notes'))) {
      if (isToggle) depth++
      if (/^\s*<\/toggle>/.test(line)) depth--
    } else {
      kept.push(line)
    }
  })
  return kept.join('\n')
}
