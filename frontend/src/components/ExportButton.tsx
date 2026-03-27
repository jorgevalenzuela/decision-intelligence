import { Decision } from '../types/decision';

function decisionToMarkdown(d: Decision): string {
  const lines: string[] = [
    `## ${d.id}: ${d.title}`,
    '',
    `- **Project:** ${d.project}`,
    `- **Status:** ${d.status}`,
    `- **Author:** ${d.author || 'Unknown'}`,
    `- **Date:** ${d.date_created.slice(0, 10)}`,
    `- **Updated:** ${d.date_updated.slice(0, 10)}`,
  ];

  if (d.superseded_by) lines.push(`- **Superseded by:** ${d.superseded_by}`);
  if (d.ai_suggested) lines.push(`- **AI Suggested:** Yes (accepted: ${d.ai_accepted ? 'Yes' : 'No'})`);

  if (d.context) {
    lines.push('', '### Context', '', d.context);
  }
  if (d.decision) {
    lines.push('', '### Decision', '', d.decision);
  }
  if (d.alternatives.length > 0) {
    lines.push('', '### Alternatives Considered', '');
    d.alternatives.forEach((a) => lines.push(`- ${a}`));
  }
  if (d.consequences) {
    lines.push('', '### Consequences', '', d.consequences);
  }
  if (d.outcome) {
    lines.push('', '### Outcome', '', d.outcome);
  }
  if (d.lesson) {
    lines.push('', '### Lesson Learned', '', d.lesson);
  }
  if (d.ai_notes) {
    lines.push('', '### AI Notes', '', d.ai_notes);
  }

  return lines.join('\n');
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportButton({ decision }: { decision: Decision }) {
  function handleExport() {
    const md = decisionToMarkdown(decision);
    download(`${decision.id}.md`, md);
  }

  return (
    <button
      onClick={handleExport}
      className="px-3 py-1.5 border rounded text-sm hover:bg-gray-50"
      title="Export as Markdown"
    >
      Export MD
    </button>
  );
}

export { decisionToMarkdown };
