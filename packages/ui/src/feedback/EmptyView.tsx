import { MessageHint, MessageTitle, MessageView } from './MessageViewParts';

interface EmptyViewProps {
  readonly title: string;
  readonly hint: string;
  readonly className?: string;
}

export const EmptyView = ({ title, hint, className }: EmptyViewProps) => (
  <MessageView role="status" className={className}>
    <MessageTitle>{title}</MessageTitle>
    <MessageHint>{hint}</MessageHint>
  </MessageView>
);
