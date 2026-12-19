export interface MeetingTask {
  title: string;
  assignee: string | null;
  deadline: string | null;
  sourceTime: string | null;
}

export interface MeetingSummary {
  summary: string;
  overallDeadline: string | null;
  tasks: MeetingTask[];
}

export interface ApiErrorResponse {
  error: string;
  code: string;
}
