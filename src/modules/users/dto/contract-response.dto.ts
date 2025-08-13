export class WorkerResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  pictureUrl: string;
  rating: number;
  hourlyRate: number;
}

export class ProjectResponseDto {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budgetType: string;
  budget: number;
  hourlyFrom: number;
  hourlyTo: number;
}

export class PaymentResponseDto {
  id: string;
  amount: number;
  status: string;
  paymentDate: Date;
  currency: string;
}

export class MilestoneResponseDto {
  id: string;
  title: string;
  status: string;
  amount: number;
  dueDate: Date;
  submittedAt: Date;
  approvedAt: Date;
}

export class ContractResponseDto {
  id: string;
  title: string;
  description: string;
  status: string;
  startDate: Date;
  endDate: Date;
  expectedEndDate: Date;
  totalBudget: number;
  totalHours: number;
  hourlyRate: number;
  totalPaid: number;
  totalBilled: number;
  isOnTime: boolean;
  isOnBudget: boolean;
  communicationRating: number;
  overallRating: number;
  worker: WorkerResponseDto;
  project: ProjectResponseDto;
  payments: PaymentResponseDto[];
  milestones: MilestoneResponseDto[];
}
