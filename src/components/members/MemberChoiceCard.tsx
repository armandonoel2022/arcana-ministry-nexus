import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { DirectoryMember, fullName, initialsOf, leaveBadge } from '@/lib/memberDirectory';

interface MemberChoiceCardProps {
  member: DirectoryMember;
  selected?: boolean;
  /** Classes applied when selected, e.g. "border-purple-500 bg-purple-50 dark:bg-purple-950". */
  selectedClassName?: string;
  /** Members on leave cannot be picked when this is set (used for the person who covers). */
  disableOnLeave?: boolean;
  onSelect?: () => void;
  children?: React.ReactNode;
}

/** Selectable member tile: photo from the member record, full name, and a grey photo + label while on leave. */
export const MemberChoiceCard = ({
  member,
  selected,
  selectedClassName = 'border-primary bg-primary/5',
  disableOnLeave,
  onSelect,
  children,
}: MemberChoiceCardProps) => {
  const name = fullName(member);
  const leave = leaveBadge(member);
  const disabled = !!(disableOnLeave && leave);

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={!!selected}
      className={cn(
        'flex flex-col items-center p-3 rounded-lg border-2 text-center transition-colors',
        selected ? selectedClassName : 'border-transparent bg-muted/50 hover:bg-muted',
        disabled && 'cursor-not-allowed opacity-80 hover:bg-muted/50',
      )}
    >
      <Avatar className={cn('w-14 h-14 mb-2', leave && 'grayscale')}>
        <AvatarImage src={member.photo_url || undefined} alt={name} className="object-cover" />
        <AvatarFallback aria-hidden="true" className="text-xs">{initialsOf(name)}</AvatarFallback>
      </Avatar>
      <p className={cn('font-medium text-xs break-words w-full', leave && 'text-muted-foreground')}>{name}</p>
      {children}
      {leave && (
        <Badge variant="secondary" className="mt-1 text-[10px] whitespace-normal bg-slate-200 text-slate-700 hover:bg-slate-200">
          {leave}
        </Badge>
      )}
    </button>
  );
};

export default MemberChoiceCard;
