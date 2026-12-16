import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { issuesService } from '@/features/issues/services/issuesService';
import type { Issue } from '@/features/issues/types/issue.types';
import { IssueMarkdown } from '@/features/issues/utils/issueMarkdown';

/** Load event history only when the user requests a copy. */
export function useCopyIssue(issue: Issue, selectedId: string | null) {
  return useMutation({
    mutationFn: async () => {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      const report = IssueMarkdown.build(issue, selectedId, (page) => issuesService.listEvents(issue.id, page));
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard.write) {
        return navigator.clipboard.writeText(await report);
      }

      // Start the write during the click so Safari retains user activation while pages load.
      const content = report.then((text) => new Blob([text], { type: 'text/plain' }));
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': content })]);
    },
    onSuccess: () => toast.success('Issue copied as Markdown', {
      description: 'Review user and request details before sharing.',
    }),
    onError: () => toast.error('Couldn’t copy the issue', {
      description: 'Check your connection and clipboard permissions, then try again.',
    }),
  });
}
