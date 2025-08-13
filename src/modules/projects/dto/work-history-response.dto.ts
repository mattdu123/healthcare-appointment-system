export class WorkHistoryResponseDto {
  id: string;
  startDate: Date;
  endDate?: Date | null;
  projectId: string;
  projectName: string;
  requesterId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class WorkerWorkHistoryResponseDto {
  workerId: string;
  workerName: string;
  totalExperience: number; // in months
  workHistory: WorkHistoryResponseDto[];
}
