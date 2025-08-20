import {
  PrismaClient,
  Role,
  BudgetType,
  ProjectStatus,
  ProposalStatus,
  NotificationType,
  NotificationStatus,
  FileSource,
  FileState,
  LevelType,
  ScopeType,
  PaymentMethod,
  Talent_Badge,
  AvailableLanguage,
  LanguageLevel,
  ConversationType,
  MessageType,
  MessageStatus,
  PresenceStatus,
  ContractStatus,
  PaymentStatus,
  MilestoneStatus,
  FeedbackType,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log('Starting database seeding...');

  // Clean the database in proper order (respecting foreign key constraints)
  console.log('Cleaning existing data...');
  await prisma.messageDelivery.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.userPresence.deleteMany();
  await prisma.chatSettings.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.hiredHistory.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.contractPayment.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.appliedProposal.deleteMany();
  await prisma.workHistory.deleteMany();
  await prisma.project.deleteMany();
  await prisma.file.deleteMany();
  await prisma.language.deleteMany();
  await prisma.education.deleteMany();
  await prisma.worker.deleteMany();
  await prisma.requester.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating users and profiles...');

  // Create admin user
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@objectways.com',
      firstName: 'Admin',
      lastName: 'User',
      password: await hashPassword('Admin123!'),
      role: Role.ADMIN,
      country: 'Japan',
      isActive: true,
      identityVerificationStatus: 'pending',
      inquiryId: null,
    },
  });

  // Create sample requesters
  const requesters = await Promise.all([
    prisma.user.create({
      data: {
        email: 'hiroaki@objectways.com',
        firstName: 'Hiroaki',
        lastName: 'Hatakeyama',
        password: await hashPassword('Requester123!'),
        role: Role.REQUESTER,
        country: 'Japan',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        requester: {
          create: {
            companyName: 'ObjectWays Japan',
            companySize: 50,
            companyWebsite: 'https://objectways.jp',
            paymentIsVerified: true,
            paymentMethod: PaymentMethod.BANK_TRANSFER,
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'akira@objectways.com',
        firstName: 'Akira',
        lastName: 'Tanaka',
        password: await hashPassword('Requester123!'),
        role: Role.REQUESTER,
        country: 'Japan',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        requester: {
          create: {
            companyName: 'Tech Solutions Inc',
            companySize: 25,
            companyWebsite: 'https://techsolutions.jp',
            paymentIsVerified: true,
            paymentMethod: PaymentMethod.CREDIT_CARD,
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'yuki@objectways.com',
        firstName: 'Yuki',
        lastName: 'Sato',
        password: await hashPassword('Requester123!'),
        role: Role.REQUESTER,
        country: 'Japan',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        requester: {
          create: {
            companyName: 'Digital Innovations Ltd',
            companySize: 100,
            companyWebsite: 'https://digitalinnovations.jp',
            paymentIsVerified: false,
            paymentMethod: PaymentMethod.PAYPAL,
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'kenji@objectways.com',
        firstName: 'Kenji',
        lastName: 'Yamamoto',
        password: await hashPassword('Requester123!'),
        role: Role.REQUESTER,
        country: 'Japan',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        requester: {
          create: {
            companyName: 'AI Research Lab',
            companySize: 15,
            companyWebsite: 'https://airesearch.jp',
            paymentIsVerified: true,
            paymentMethod: PaymentMethod.CREDIT_CARD,
          },
        },
      },
    }),
  ]);

  // Create sample files for requesters
  console.log('Creating sample files...');
  await Promise.all([
    prisma.file.create({
      data: {
        filename: 'sample1.pdf',
        originalName: 'Sample Document 1.pdf',
        mimeType: 'application/pdf',
        size: 1024,
        source: FileSource.LOCAL,
        state: FileState.PROCESSED,
        path: '/uploads/sample1.pdf',
        createdBy: {
          connect: { id: requesters[0].id },
        },
        metadata: {
          extractedText: 'Sample document content',
          pageCount: 5,
          language: 'en',
        },
        isActive: true,
      },
    }),
    prisma.file.create({
      data: {
        filename: 'sample2.pdf',
        originalName: 'Sample Document 2.pdf',
        mimeType: 'application/pdf',
        size: 2048,
        source: FileSource.LOCAL,
        state: FileState.PROCESSED,
        path: '/uploads/sample2.pdf',
        createdBy: {
          connect: { id: requesters[1].id },
        },
        metadata: {
          extractedText: 'Another sample document',
          pageCount: 3,
          language: 'en',
        },
        isActive: true,
      },
    }),
    prisma.file.create({
      data: {
        filename: 'data.csv',
        originalName: 'Customer Data.csv',
        mimeType: 'text/csv',
        size: 512,
        source: FileSource.S3,
        state: FileState.PROCESSED,
        path: 's3://bucket/data/customer-data.csv',
        createdBy: {
          connect: { id: requesters[2].id },
        },
        metadata: {
          rowCount: 1000,
          columns: ['id', 'name', 'email', 'purchase_amount'],
          delimiter: ',',
        },
        isActive: true,
      },
    }),
    prisma.file.create({
      data: {
        filename: 'dataset.json',
        originalName: 'AI Training Dataset.json',
        mimeType: 'application/json',
        size: 4096,
        source: FileSource.SNOWFLAKE,
        state: FileState.PROCESSED,
        path: 'snowflake://warehouse/datasets/ai-training.json',
        createdBy: {
          connect: { id: requesters[3].id },
        },
        metadata: {
          recordCount: 5000,
          schema: ['input', 'output', 'label'],
          format: 'jsonl',
        },
        isActive: true,
      },
    }),
    prisma.file.create({
      data: {
        filename: 'model.pkl',
        originalName: 'Machine Learning Model.pkl',
        mimeType: 'application/octet-stream',
        size: 8192,
        source: FileSource.DATABRICKS,
        state: FileState.PROCESSED,
        path: 'databricks://workspace/models/ml-model.pkl',
        createdBy: {
          connect: { id: requesters[3].id },
        },
        metadata: {
          modelType: 'random_forest',
          version: '1.0.0',
          accuracy: 0.95,
        },
        isActive: true,
      },
    }),
  ]);

  // Create sample workers
  console.log('Creating workers...');
  const workers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alex@objectways.com',
        firstName: 'Alex',
        lastName: 'Smith',
        password: await hashPassword('Worker123!'),
        role: Role.WORKER,
        country: 'USA',
        isActive: true,
        identityVerificationStatus: 'completed',
        inquiryId: null,
        worker: {
          create: {
            skills: [
              'Data Annotation',
              'Image Classification',
              'Text Analysis',
              'Python',
              'TensorFlow',
              'OpenCV',
            ],
            category: ['Data Science', 'Machine Learning'],
            speciality: ['Computer Vision', 'NLP'],
            title: 'Senior Data Scientist',
            overview:
              'Experienced data scientist with focus on computer vision and NLP. Specialized in building scalable machine learning solutions.',
            rating: 4.8,
            completedTasks: 15,
            totalHours: 1200,
            totalProjects: 15,
            totalEarnings: 25000.0,
            country: 'USA',
            streetAddress: '123 Tech Street',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94105',
            pictureUrl: 'https://storage.example.com/profiles/alex.jpg',
            hourlyRate: 100,
            talentBadge: Talent_Badge.RISING_TALENT,
            languages: {
              create: [
                {
                  name: AvailableLanguage.ENGLISH,
                  level: LanguageLevel.NATIVE_OR_BILINGUAL,
                },
                {
                  name: AvailableLanguage.SPANISH,
                  level: LanguageLevel.CONVERSATIONAL,
                },
              ],
            },
            education: {
              create: [
                {
                  schoolName: 'Stanford University',
                  degree: 'Master of Science',
                  fieldOfStudy: 'Computer Science',
                  startDate: new Date('2016-09-01'),
                  endDate: new Date('2018-06-01'),
                  description: 'Specialized in Machine Learning and AI',
                },
                {
                  schoolName: 'University of California, Berkeley',
                  degree: 'Bachelor of Science',
                  fieldOfStudy: 'Computer Science',
                  startDate: new Date('2012-09-01'),
                  endDate: new Date('2016-06-01'),
                  description: 'Graduated with honors',
                },
              ],
            },
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'maria@objectways.com',
        firstName: 'Maria',
        lastName: 'Garcia',
        password: await hashPassword('Worker123!'),
        role: Role.WORKER,
        country: 'Spain',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        worker: {
          create: {
            skills: [
              'Data Entry',
              'Content Moderation',
              'Translation',
              'Excel',
              'Quality Assurance',
            ],
            category: ['Data Entry', 'Content'],
            speciality: ['Multilingual Content', 'Quality Assurance'],
            title: 'Content Specialist',
            overview:
              'Multilingual content specialist with focus on quality assurance and data entry. Fluent in English, Spanish, and French.',
            rating: 4.5,
            completedTasks: 8,
            totalHours: 600,
            totalProjects: 8,
            totalEarnings: 8000.0,
            country: 'Spain',
            streetAddress: '456 Content Ave',
            city: 'Madrid',
            state: 'Madrid',
            zipCode: '28001',
            pictureUrl: 'https://storage.example.com/profiles/maria.jpg',
            hourlyRate: 100,
            talentBadge: Talent_Badge.RISING_TALENT,
            languages: {
              create: [
                {
                  name: AvailableLanguage.ENGLISH,
                  level: LanguageLevel.FLUENT,
                },
                {
                  name: AvailableLanguage.SPANISH,
                  level: LanguageLevel.NATIVE_OR_BILINGUAL,
                },
                {
                  name: AvailableLanguage.FRENCH,
                  level: LanguageLevel.CONVERSATIONAL,
                },
              ],
            },
            education: {
              create: [
                {
                  schoolName: 'Universidad Complutense de Madrid',
                  degree: 'Bachelor of Arts',
                  fieldOfStudy: 'Translation and Interpreting',
                  startDate: new Date('2015-09-01'),
                  endDate: new Date('2019-06-01'),
                  description: 'Specialized in English-Spanish translation',
                },
              ],
            },
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'peter@objectways.com',
        firstName: 'Peter',
        lastName: 'Chen',
        password: await hashPassword('Worker123!'),
        role: Role.WORKER,
        country: 'China',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        worker: {
          create: {
            skills: [
              'Data Analysis',
              'Machine Learning',
              'Python',
              'SQL',
              'Pandas',
            ],
            category: ['Data Science', 'Machine Learning'],
            speciality: ['Deep Learning', 'Big Data'],
            title: 'Machine Learning Engineer',
            overview:
              'Upcoming ML engineer with focus on deep learning and data analysis. Passionate about AI applications.',
            rating: 0,
            completedTasks: 0,
            totalHours: 0,
            totalProjects: 0,
            totalEarnings: 0.0,
            country: 'China',
            streetAddress: '789 AI Road',
            city: 'Shanghai',
            state: 'Shanghai',
            zipCode: '200000',
            pictureUrl: 'https://storage.example.com/profiles/peter.jpg',
            hourlyRate: 100,
            talentBadge: Talent_Badge.EXPERT_VETTED,
            languages: {
              create: [
                {
                  name: AvailableLanguage.ENGLISH,
                  level: LanguageLevel.FLUENT,
                },
                {
                  name: AvailableLanguage.CHINESE,
                  level: LanguageLevel.NATIVE_OR_BILINGUAL,
                },
              ],
            },
            education: {
              create: [
                {
                  schoolName: 'Shanghai Jiao Tong University',
                  degree: 'Master of Engineering',
                  fieldOfStudy: 'Computer Science',
                  startDate: new Date('2020-09-01'),
                  endDate: new Date('2022-06-01'),
                  description: 'Focused on Machine Learning and AI',
                },
                {
                  schoolName: 'Fudan University',
                  degree: 'Bachelor of Science',
                  fieldOfStudy: 'Mathematics',
                  startDate: new Date('2016-09-01'),
                  endDate: new Date('2020-06-01'),
                  description:
                    'Applied Mathematics with Computer Science minor',
                },
              ],
            },
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'sarah@objectways.com',
        firstName: 'Sarah',
        lastName: 'Johnson',
        password: await hashPassword('Worker123!'),
        role: Role.WORKER,
        country: 'Canada',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        worker: {
          create: {
            skills: [
              'Web Development',
              'React',
              'Node.js',
              'TypeScript',
              'Next.js',
            ],
            category: ['Web Development', 'Frontend'],
            speciality: ['React Development', 'UI/UX'],
            title: 'Frontend Developer',
            overview:
              'Experienced frontend developer specializing in React and modern web technologies.',
            rating: 4.7,
            completedTasks: 12,
            totalHours: 900,
            totalProjects: 12,
            totalEarnings: 18000.0,
            country: 'Canada',
            streetAddress: '321 Web Street',
            city: 'Toronto',
            state: 'Ontario',
            zipCode: 'M5V 3A8',
            pictureUrl: 'https://storage.example.com/profiles/sarah.jpg',
            hourlyRate: 100,
            talentBadge: Talent_Badge.TOP_RATED,
            languages: {
              create: [
                {
                  name: AvailableLanguage.ENGLISH,
                  level: LanguageLevel.NATIVE_OR_BILINGUAL,
                },
                {
                  name: AvailableLanguage.FRENCH,
                  level: LanguageLevel.BASIC,
                },
              ],
            },
            education: {
              create: [
                {
                  schoolName: 'University of Toronto',
                  degree: 'Bachelor of Science',
                  fieldOfStudy: 'Computer Science',
                  startDate: new Date('2017-09-01'),
                  endDate: new Date('2021-06-01'),
                  description: 'Specialized in Software Engineering',
                },
              ],
            },
          },
        },
      },
    }),
    prisma.user.create({
      data: {
        email: 'david@objectways.com',
        firstName: 'David',
        lastName: 'Kim',
        password: await hashPassword('Worker123!'),
        role: Role.WORKER,
        country: 'South Korea',
        isActive: true,
        identityVerificationStatus: 'pending',
        inquiryId: null,
        worker: {
          create: {
            skills: [
              'Mobile Development',
              'React Native',
              'iOS',
              'Android',
              'Flutter',
            ],
            category: ['Mobile Development', 'App Development'],
            speciality: ['Cross-platform Development', 'Mobile UI/UX'],
            title: 'Mobile App Developer',
            overview:
              'Experienced mobile developer with expertise in React Native and cross-platform development.',
            rating: 4.6,
            completedTasks: 10,
            totalHours: 750,
            totalProjects: 10,
            totalEarnings: 15000.0,
            country: 'South Korea',
            streetAddress: '567 Mobile Ave',
            city: 'Seoul',
            state: 'Seoul',
            zipCode: '04523',
            pictureUrl: 'https://storage.example.com/profiles/david.jpg',
            hourlyRate: 100,
            talentBadge: Talent_Badge.TOP_RATED_PLUS,
            languages: {
              create: [
                {
                  name: AvailableLanguage.ENGLISH,
                  level: LanguageLevel.FLUENT,
                },
                {
                  name: AvailableLanguage.JAPANESE,
                  level: LanguageLevel.CONVERSATIONAL,
                },
              ],
            },
            education: {
              create: [
                {
                  schoolName: 'Seoul National University',
                  degree: 'Bachelor of Engineering',
                  fieldOfStudy: 'Computer Science',
                  startDate: new Date('2016-03-01'),
                  endDate: new Date('2020-02-01'),
                  description: 'Specialized in Software Engineering',
                },
              ],
            },
          },
        },
      },
    }),
  ]);

  // Get all users for chat system
  const allUsers = [adminUser, ...requesters, ...workers];

  // Create user presence for all users
  console.log('Creating user presence...');
  await Promise.all(
    allUsers.map((user, index) =>
      prisma.userPresence.create({
        data: {
          userId: user.id,
          status:
            index % 3 === 0
              ? PresenceStatus.ONLINE
              : index % 3 === 1
                ? PresenceStatus.AWAY
                : PresenceStatus.OFFLINE,
          lastSeen: new Date(Date.now() - Math.random() * 86400000), // Random within last 24 hours
          isOnline: index % 3 === 0,
          deviceInfo: {
            browser: ['Chrome', 'Firefox', 'Safari'][index % 3],
            os: ['Windows', 'macOS', 'Linux'][index % 3],
            device: 'Desktop',
          },
        },
      })
    )
  );

  // Create chat settings for all users
  console.log('Creating chat settings...');
  await Promise.all(
    allUsers.map((user, index) =>
      prisma.chatSettings.create({
        data: {
          userId: user.id,
          emailNotifications: index % 2 === 0,
          pushNotifications: true,
          soundNotifications: index % 3 !== 0,
          showOnlineStatus: index % 4 !== 0,
          allowDirectMessages: true,
          autoMarkAsRead: index % 5 === 0,
          theme: index % 2 === 0 ? 'light' : 'dark',
          fontSize: ['small', 'medium', 'large'][index % 3],
        },
      })
    )
  );

  // Get requester IDs from the created users
  const requesterIds = await Promise.all(
    requesters.map(async (user) => {
      const requester = await prisma.requester.findFirst({
        where: { userId: user.id },
      });
      return requester?.id;
    })
  );

  // Create sample projects
  console.log('Creating projects...');
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        title: 'Image Classification Project',
        description:
          'Classify images into different categories for e-commerce product catalog. Need to process 10,000 product images and categorize them into 50 different product categories.',
        requiredSkills: ['Python', 'TensorFlow', 'Image Processing', 'OpenCV'],
        scope: ScopeType.MEDIUM,
        level: LevelType.Intermediate,
        budgetType: BudgetType.FIXED,
        budget: 2500.0,
        estimatedHours: 80,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        requireIdVerification: true,
        status: ProjectStatus.OPEN,
        requesterId: requesterIds[0]!,
        isActive: true,
      },
    }),
    prisma.project.create({
      data: {
        title: 'Data Entry Project',
        description:
          'Enter data from scanned documents into Excel spreadsheets. Need to process 500 scanned invoices and extract key information.',
        requiredSkills: ['Excel', 'Data Entry', 'Attention to Detail'],
        scope: ScopeType.SMALL,
        level: LevelType.Entry,
        budgetType: BudgetType.HOURLY,
        hourlyFrom: 25.0,
        hourlyTo: 30.0,
        estimatedHours: 40,
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        requireIdVerification: true,
        status: ProjectStatus.OPEN,
        requesterId: requesterIds[1]!,
        isActive: true,
      },
    }),
    prisma.project.create({
      data: {
        title: 'React Web Application',
        description:
          'Build a modern React web application with TypeScript for a project management system. Include user authentication, dashboard, and real-time updates.',
        requiredSkills: ['React', 'TypeScript', 'Node.js', 'Next.js'],
        scope: ScopeType.LARGE,
        level: LevelType.Expert,
        budgetType: BudgetType.FIXED,
        budget: 5000.0,
        estimatedHours: 120,
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
        requireIdVerification: true,
        status: ProjectStatus.OPEN,
        requesterId: requesterIds[2]!,
        isActive: true,
      },
    }),
    prisma.project.create({
      data: {
        title: 'Content Moderation',
        description:
          'Moderate user-generated content for social media platform. Review and classify content based on community guidelines.',
        requiredSkills: ['Content Moderation', 'English', 'Spanish'],
        scope: ScopeType.MEDIUM,
        level: LevelType.Entry,
        budgetType: BudgetType.HOURLY,
        hourlyFrom: 20.0,
        hourlyTo: 25.0,
        estimatedHours: 60,
        deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        requireIdVerification: false,
        status: ProjectStatus.OPEN,
        requesterId: requesterIds[0]!,
        isActive: true,
      },
    }),
    prisma.project.create({
      data: {
        title: 'AI Model Training Data Preparation',
        description:
          'Prepare and clean training data for machine learning models. Process and annotate 50,000 text samples for sentiment analysis.',
        requiredSkills: [
          'Python',
          'Pandas',
          'Data Cleaning',
          'Machine Learning',
        ],
        scope: ScopeType.LARGE,
        level: LevelType.Intermediate,
        budgetType: BudgetType.FIXED,
        budget: 3500.0,
        estimatedHours: 100,
        deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days from now
        requireIdVerification: true,
        status: ProjectStatus.OPEN,
        requesterId: requesterIds[3]!,
        isActive: true,
      },
    }),
    prisma.project.create({
      data: {
        title: 'Mobile App Development',
        description:
          'Develop a cross-platform mobile application for food delivery service using React Native.',
        requiredSkills: ['React Native', 'JavaScript', 'Mobile Development'],
        scope: ScopeType.LARGE,
        level: LevelType.Expert,
        budgetType: BudgetType.FIXED,
        budget: 6000.0,
        estimatedHours: 150,
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        requireIdVerification: true,
        status: ProjectStatus.DRAFT,
        requesterId: requesterIds[1]!,
        isActive: true,
      },
    }),
  ]);

  // Get worker IDs from the created users
  const workerIds = await Promise.all(
    workers.map(async (user) => {
      const worker = await prisma.worker.findFirst({
        where: { userId: user.id },
      });
      return worker?.id;
    })
  );

  // Create sample applications
  console.log('Creating project applications...');
  const applications = await Promise.all([
    prisma.appliedProposal.create({
      data: {
        projectId: projects[0].id,
        requesterId: requesterIds[0]!,
        workerId: workerIds[0]!,
        status: ProposalStatus.PENDING,
        proposal:
          'I have extensive experience in image classification and can complete this project efficiently. I have worked on similar projects for e-commerce platforms and can deliver high-quality results within the timeline.',
        wasVerifiedAtProposal: true,
        isActive: true,
      },
    }),
    prisma.appliedProposal.create({
      data: {
        projectId: projects[1].id,
        requesterId: requesterIds[1]!,
        workerId: workerIds[1]!,
        status: ProposalStatus.PENDING,
        proposal:
          'I am experienced in data entry and can work efficiently. I have a high accuracy rate and attention to detail. I can complete this project within 35 hours.',
        proposedHours: 35,
        wasVerifiedAtProposal: true,
        isActive: true,
      },
    }),
    prisma.appliedProposal.create({
      data: {
        projectId: projects[2].id,
        requesterId: requesterIds[2]!,
        workerId: workerIds[3]!,
        status: ProposalStatus.ACCEPTED,
        proposal:
          'I am a senior React developer with 5+ years of experience. I can build a scalable and maintainable application with modern best practices.',
        wasVerifiedAtProposal: true,
        isActive: true,
      },
    }),
    prisma.appliedProposal.create({
      data: {
        projectId: projects[3].id,
        requesterId: requesterIds[0]!,
        workerId: workerIds[1]!,
        status: ProposalStatus.PENDING,
        proposal:
          'I am bilingual in English and Spanish and have experience in content moderation. I can work flexible hours and maintain high quality standards.',
        proposedHours: 55,
        wasVerifiedAtProposal: false,
        isActive: true,
      },
    }),
    prisma.appliedProposal.create({
      data: {
        projectId: projects[4].id,
        requesterId: requesterIds[3]!,
        workerId: workerIds[2]!,
        status: ProposalStatus.PENDING,
        proposal:
          'I have experience in data preparation for ML models. I can efficiently process and clean the text data for sentiment analysis training.',
        wasVerifiedAtProposal: false,
        isActive: true,
      },
    }),
    prisma.appliedProposal.create({
      data: {
        projectId: projects[2].id,
        requesterId: requesterIds[2]!,
        workerId: workerIds[4]!,
        status: ProposalStatus.REJECTED,
        proposal:
          'I can develop the React application with modern technologies. I have experience with TypeScript and Next.js.',
        wasVerifiedAtProposal: true,
        isActive: true,
      },
    }),
  ]);

  // Create sample contracts
  console.log('Creating contracts...');
  const contracts = await Promise.all([
    prisma.contract.create({
      data: {
        projectId: projects[0].id,
        requesterId: requesterIds[0]!,
        workerId: workerIds[0]!,
        appliedProposalId: applications[0].id,
        status: ContractStatus.ACTIVE,
        contractType: BudgetType.FIXED,
        totalBudget: 2500.0,
        totalHours: 80,
        hourlyRate: 31.25,
        totalPaid: 1250.0,
        totalBilled: 1250.0,
        startDate: new Date('2024-01-15'),
        expectedEndDate: new Date('2024-02-15'),
        title: 'Image Classification Project Contract',
        description:
          'Contract for image classification project with 10,000 product images',
        terms: 'Fixed price contract with milestone payments',
        deliverables: [
          'Data preprocessing pipeline',
          'Model training scripts',
          'Classification results',
          'Documentation',
        ],
        isOnTime: true,
        isOnBudget: true,
        qualityRating: 4.8,
        communicationRating: 4.9,
        overallRating: 4.85,
        isActive: true,
      },
    }),
    prisma.contract.create({
      data: {
        projectId: projects[2].id,
        requesterId: requesterIds[2]!,
        workerId: workerIds[3]!,
        appliedProposalId: applications[2].id,
        status: ContractStatus.COMPLETED,
        contractType: BudgetType.FIXED,
        totalBudget: 5000.0,
        totalHours: 120,
        hourlyRate: 41.67,
        totalPaid: 5000.0,
        totalBilled: 5000.0,
        startDate: new Date('2023-06-01'),
        endDate: new Date('2023-11-30'),
        title: 'React Web Application Contract',
        description: 'Contract for React web application with TypeScript',
        terms: 'Fixed price contract with milestone payments',
        deliverables: [
          'User authentication system',
          'Dashboard components',
          'Real-time updates',
          'Deployment setup',
        ],
        isOnTime: true,
        isOnBudget: true,
        qualityRating: 4.7,
        communicationRating: 4.8,
        overallRating: 4.75,
        isActive: true,
      },
    }),
    prisma.contract.create({
      data: {
        projectId: projects[1].id,
        requesterId: requesterIds[1]!,
        workerId: workerIds[1]!,
        appliedProposalId: applications[1].id,
        status: ContractStatus.ACTIVE,
        contractType: BudgetType.HOURLY,
        hourlyRate: 25.0,
        totalHours: 35,
        totalPaid: 875.0,
        totalBilled: 875.0,
        startDate: new Date('2024-01-20'),
        expectedEndDate: new Date('2024-02-03'),
        title: 'Data Entry Project Contract',
        description: 'Hourly contract for data entry from scanned documents',
        terms: 'Hourly contract with weekly payments',
        deliverables: [
          'Processed Excel spreadsheets',
          'Data validation reports',
          'Quality assurance documentation',
        ],
        isOnTime: true,
        isOnBudget: true,
        qualityRating: 4.5,
        communicationRating: 4.6,
        overallRating: 4.55,
        isActive: true,
      },
    }),
  ]);

  // Create sample contract payments
  console.log('Creating contract payments...');
  const contractPayments = await Promise.all([
    prisma.contractPayment.create({
      data: {
        contractId: contracts[0].id,
        amount: 1250.0,
        currency: 'USD',
        status: PaymentStatus.COMPLETED,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        description: 'First milestone payment for image classification project',
        invoiceNumber: 'INV-2024-001',
        transactionId: 'TXN-001-2024',
        paymentDate: new Date('2024-01-30'),
        processedAt: new Date('2024-01-30'),
        platformFee: 125.0,
        serviceFee: 25.0,
        netAmount: 1100.0,
        isDisputed: false,
      },
    }),
    prisma.contractPayment.create({
      data: {
        contractId: contracts[1].id,
        amount: 2500.0,
        currency: 'USD',
        status: PaymentStatus.COMPLETED,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        description: 'First milestone payment for React application',
        invoiceNumber: 'INV-2023-002',
        transactionId: 'TXN-002-2023',
        paymentDate: new Date('2023-08-15'),
        processedAt: new Date('2023-08-15'),
        platformFee: 250.0,
        serviceFee: 50.0,
        netAmount: 2200.0,
        isDisputed: false,
      },
    }),
    prisma.contractPayment.create({
      data: {
        contractId: contracts[1].id,
        amount: 2500.0,
        currency: 'USD',
        status: PaymentStatus.COMPLETED,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        description: 'Final payment for React application',
        invoiceNumber: 'INV-2023-003',
        transactionId: 'TXN-003-2023',
        paymentDate: new Date('2023-11-30'),
        processedAt: new Date('2023-11-30'),
        platformFee: 250.0,
        serviceFee: 50.0,
        netAmount: 2200.0,
        isDisputed: false,
      },
    }),
    prisma.contractPayment.create({
      data: {
        contractId: contracts[2].id,
        amount: 875.0,
        currency: 'USD',
        status: PaymentStatus.COMPLETED,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        description: 'Weekly payment for data entry project',
        invoiceNumber: 'INV-2024-004',
        transactionId: 'TXN-004-2024',
        paymentDate: new Date('2024-01-27'),
        processedAt: new Date('2024-01-27'),
        platformFee: 87.5,
        serviceFee: 17.5,
        netAmount: 770.0,
        isDisputed: false,
      },
    }),
  ]);

  // Create sample milestones
  console.log('Creating milestones...');
  const milestones = await Promise.all([
    prisma.milestone.create({
      data: {
        contractId: contracts[0].id,
        title: 'Data Preprocessing Pipeline',
        description:
          'Complete data preprocessing pipeline for image classification',
        amount: 1250.0,
        status: MilestoneStatus.APPROVED,
        dueDate: new Date('2024-01-30'),
        submittedAt: new Date('2024-01-28'),
        approvedAt: new Date('2024-01-30'),
        deliverables: [
          'Data preprocessing scripts',
          'Data validation reports',
          'Sample processed images',
        ],
        feedback:
          'Excellent work on the data preprocessing pipeline. The quality is outstanding.',
        paymentId: contractPayments[0].id,
      },
    }),
    prisma.milestone.create({
      data: {
        contractId: contracts[0].id,
        title: 'Model Training and Results',
        description:
          'Complete model training and deliver classification results',
        amount: 1250.0,
        status: MilestoneStatus.PENDING,
        dueDate: new Date('2024-02-15'),
        deliverables: [
          'Trained model files',
          'Classification results',
          'Performance metrics',
          'Documentation',
        ],
      },
    }),
    prisma.milestone.create({
      data: {
        contractId: contracts[1].id,
        title: 'Authentication System',
        description: 'Implement user authentication system with JWT',
        amount: 2500.0,
        status: MilestoneStatus.APPROVED,
        dueDate: new Date('2023-08-15'),
        submittedAt: new Date('2023-08-12'),
        approvedAt: new Date('2023-08-15'),
        deliverables: [
          'User registration',
          'Login system',
          'JWT implementation',
          'Password reset',
        ],
        feedback:
          'Great implementation of the authentication system. Very secure and well-documented.',
        paymentId: contractPayments[1].id,
      },
    }),
    prisma.milestone.create({
      data: {
        contractId: contracts[1].id,
        title: 'Dashboard and Real-time Features',
        description: 'Complete dashboard with real-time updates',
        amount: 2500.0,
        status: MilestoneStatus.APPROVED,
        dueDate: new Date('2023-11-30'),
        submittedAt: new Date('2023-11-28'),
        approvedAt: new Date('2023-11-30'),
        deliverables: [
          'Dashboard components',
          'Real-time updates',
          'Deployment setup',
          'User documentation',
        ],
        feedback:
          'Outstanding work on the dashboard. The real-time features work perfectly.',
        paymentId: contractPayments[2].id,
      },
    }),
  ]);

  // Create sample hired history records
  console.log('Creating hired history records...');
  await Promise.all([
    prisma.hiredHistory.create({
      data: {
        contractId: contracts[1].id,
        requesterId: requesterIds[2]!,
        workerId: workerIds[3]!,
        projectTitle: 'React Web Application',
        projectDescription:
          'Build a modern React web application with TypeScript for a project management system',
        projectSkills: ['React', 'TypeScript', 'Node.js', 'Next.js'],
        totalSpent: 5000.0,
        totalHours: 120,
        averageHourlyRate: 41.67,
        projectRating: 4.7,
        workerRating: 4.8,
        requesterRating: 4.6,
        feedback:
          'Excellent developer with great communication skills. Delivered high-quality work on time.',
        feedbackType: FeedbackType.POSITIVE,
        startDate: new Date('2023-06-01'),
        endDate: new Date('2023-11-30'),
        duration: 182,
        wasCompleted: true,
        wasOnTime: true,
        wasOnBudget: true,
        completionPercentage: 100.0,
        wouldRehire: true,
        rehireReason:
          'High quality work, excellent communication, and reliable delivery',
      },
    }),
  ]);

  // Create sample work history entries
  console.log('Creating work history...');
  await Promise.all([
    prisma.workHistory.create({
      data: {
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        workerId: workerIds[0]!,
        projectId: projects[0].id,
        requesterId: requesterIds[0]!,
      },
    }),
    prisma.workHistory.create({
      data: {
        startDate: new Date('2023-06-01'),
        endDate: new Date('2023-11-30'),
        workerId: workerIds[3]!,
        projectId: projects[2].id,
        requesterId: requesterIds[2]!,
      },
    }),
  ]);

  // Create sample conversations
  console.log('Creating conversations...');
  const conversations = await Promise.all([
    // Direct message between requester and worker
    prisma.conversation.create({
      data: {
        type: ConversationType.DIRECT_MESSAGE,
        createdBy: requesters[0].id,
        lastMessageAt: new Date(),
        lastMessage:
          'Thank you for your application. Could you provide some examples of your previous work?',
        isActive: true,
      },
    }),
    // Project chat for React Web Application
    prisma.conversation.create({
      data: {
        type: ConversationType.PROJECT_CHAT,
        name: 'React Web Application - Project Discussion',
        description:
          'Discussion about the React Web Application project requirements and progress',
        projectId: projects[2].id,
        createdBy: requesters[2].id,
        lastMessageAt: new Date(),
        lastMessage:
          'I can start immediately. I will begin with the project setup and architecture planning.',
        isActive: true,
      },
    }),
    // Group chat for data entry team
    prisma.conversation.create({
      data: {
        type: ConversationType.GROUP_CHAT,
        name: 'Data Entry Team',
        description: 'Coordination and updates for data entry projects',
        createdBy: requesters[1].id,
        lastMessageAt: new Date(),
        lastMessage:
          'I can work for $25/hour as specified in the project. I am flexible with the schedule.',
        isActive: true,
      },
    }),
    // Another direct message
    prisma.conversation.create({
      data: {
        type: ConversationType.DIRECT_MESSAGE,
        createdBy: workers[2].id,
        lastMessageAt: new Date(),
        lastMessage:
          'I would like to discuss the AI training data requirements in more detail.',
        isActive: true,
      },
    }),
    // Contract chat for active image classification project
    prisma.conversation.create({
      data: {
        type: ConversationType.CONTRACT_CHAT,
        name: 'Image Classification Project - Contract Discussion',
        description:
          'Contract-related discussions for the image classification project',
        contractId: contracts[0].id,
        createdBy: requesters[0].id,
        lastMessageAt: new Date(),
        lastMessage:
          'Great progress on the data preprocessing! When can we expect the model training to begin?',
        isActive: true,
      },
    }),
    // Contract chat for completed React project
    prisma.conversation.create({
      data: {
        type: ConversationType.CONTRACT_CHAT,
        name: 'React Web Application - Contract Discussion',
        description:
          'Contract-related discussions for the completed React project',
        contractId: contracts[1].id,
        createdBy: requesters[2].id,
        lastMessageAt: new Date(Date.now() - 86400000), // 1 day ago
        lastMessage:
          'Thank you for the excellent work! The application is working perfectly.',
        isActive: true,
      },
    }),
  ]);

  // Create conversation participants
  console.log('Creating conversation participants...');
  const currentTime = new Date();
  await Promise.all([
    // Direct message conversation 1 participants
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[0].id,
        userId: requesters[0].id,
        role: Role.ADMIN,
        lastReadAt: currentTime,
        unreadCount: 0,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[0].id,
        userId: workers[0].id,
        role: Role.WORKER,
        lastReadAt: new Date(currentTime.getTime() - 300000), // 5 minutes ago
        unreadCount: 1,
      },
    }),
    // Project chat participants
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[1].id,
        userId: requesters[2].id,
        role: Role.ADMIN,
        lastReadAt: currentTime,
        unreadCount: 0,
        isPinned: true,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[1].id,
        userId: workers[3].id,
        role: Role.WORKER,
        lastReadAt: currentTime,
        unreadCount: 0,
        isPinned: true,
      },
    }),
    // Group chat participants
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[2].id,
        userId: requesters[1].id,
        role: Role.ADMIN,
        lastReadAt: currentTime,
        unreadCount: 0,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[2].id,
        userId: workers[1].id,
        role: Role.WORKER,
        lastReadAt: new Date(currentTime.getTime() - 600000), // 10 minutes ago
        unreadCount: 2,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[2].id,
        userId: workers[3].id,
        role: Role.WORKER,
        lastReadAt: new Date(currentTime.getTime() - 1800000), // 30 minutes ago
        unreadCount: 5,
        isMuted: true,
      },
    }),
    // Direct message conversation 2 participants
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[3].id,
        userId: workers[2].id,
        role: Role.ADMIN,
        lastReadAt: currentTime,
        unreadCount: 0,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[3].id,
        userId: requesters[3].id,
        role: Role.REQUESTER,
        lastReadAt: new Date(currentTime.getTime() - 900000), // 15 minutes ago
        unreadCount: 1,
      },
    }),
    // Contract chat 1 participants (Image Classification)
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[4].id,
        userId: requesters[0].id,
        role: Role.REQUESTER,
        lastReadAt: currentTime,
        unreadCount: 0,
        isPinned: true,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[4].id,
        userId: workers[0].id,
        role: Role.WORKER,
        lastReadAt: currentTime,
        unreadCount: 0,
        isPinned: true,
      },
    }),
    // Contract chat 2 participants (React Project)
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[5].id,
        userId: requesters[2].id,
        role: Role.REQUESTER,
        lastReadAt: new Date(currentTime.getTime() - 86400000), // 1 day ago
        unreadCount: 0,
      },
    }),
    prisma.conversationParticipant.create({
      data: {
        conversationId: conversations[5].id,
        userId: workers[3].id,
        role: Role.WORKER,
        lastReadAt: new Date(currentTime.getTime() - 86400000), // 1 day ago
        unreadCount: 0,
      },
    }),
  ]);

  // Create sample chat messages
  console.log('Creating chat messages...');
  const chatMessages = await Promise.all([
    // Messages in conversation 1 (Direct message)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[0].id,
        senderId: requesters[0].id,
        content:
          'Thank you for your application. Could you provide some examples of your previous work?',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 3600000), // 1 hour ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[0].id,
        senderId: workers[0].id,
        content:
          'I have attached my portfolio with previous image classification projects.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 1800000), // 30 minutes ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[0].id,
        senderId: workers[0].id,
        content: 'Here is a sample project I completed last month.',
        type: MessageType.FILE,
        fileUrl: 'https://storage.example.com/files/portfolio-sample.pdf',
        fileName: 'portfolio-sample.pdf',
        fileSize: 2048576,
        fileMimeType: 'application/pdf',
        createdAt: new Date(currentTime.getTime() - 1200000), // 20 minutes ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[0].id,
        senderId: requesters[0].id,
        content: 'Looks great! When can you start?',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 300000), // 5 minutes ago
      },
    }),
    // Messages in conversation 2 (Project chat)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[1].id,
        senderId: requesters[2].id,
        content:
          'Welcome to the React Web Application project! When can you start working on this?',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 7200000), // 2 hours ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[1].id,
        senderId: workers[3].id,
        content:
          'I can start immediately. I will begin with the project setup and architecture planning.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 5400000), // 1.5 hours ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[1].id,
        senderId: requesters[2].id,
        content: 'Perfect! Please keep me updated on your progress.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 3600000), // 1 hour ago
      },
    }),
    // Messages in conversation 3 (Group chat)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[2].id,
        senderId: requesters[1].id,
        content: 'What is your hourly rate for this project?',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 2400000), // 40 minutes ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[2].id,
        senderId: workers[1].id,
        content:
          'I can work for $25/hour as specified in the project. I am flexible with the schedule.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 1800000), // 30 minutes ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[2].id,
        senderId: workers[3].id,
        content: 'I can also contribute to this project if needed.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 600000), // 10 minutes ago
      },
    }),
    // Messages in conversation 4 (Direct message)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[3].id,
        senderId: workers[2].id,
        content:
          'I would like to discuss the AI training data requirements in more detail.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 900000), // 15 minutes ago
      },
    }),
    // Messages in contract conversation 1 (Image Classification)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[4].id,
        senderId: requesters[0].id,
        content:
          "Welcome to the contract! I'm looking forward to working with you on this image classification project.",
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 86400000), // 1 day ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[4].id,
        senderId: workers[0].id,
        content:
          "Thank you! I've started working on the data preprocessing pipeline. I should have the first milestone ready by next week.",
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 82800000), // 23 hours ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[4].id,
        senderId: requesters[0].id,
        content:
          'Great progress on the data preprocessing! When can we expect the model training to begin?',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 3600000), // 1 hour ago
      },
    }),
    // Messages in contract conversation 2 (React Project)
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[5].id,
        senderId: requesters[2].id,
        content:
          'The React application looks fantastic! The authentication system is working perfectly.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 172800000), // 2 days ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[5].id,
        senderId: workers[3].id,
        content:
          "Thank you! I'm glad you're happy with the authentication system. The dashboard is also ready for review.",
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 165600000), // 1.9 days ago
      },
    }),
    prisma.chatMessage.create({
      data: {
        conversationId: conversations[5].id,
        senderId: requesters[2].id,
        content:
          'Thank you for the excellent work! The application is working perfectly.',
        type: MessageType.TEXT,
        createdAt: new Date(currentTime.getTime() - 86400000), // 1 day ago
      },
    }),
  ]);

  // Create message delivery records
  console.log('Creating message delivery records...');

  for (const message of chatMessages) {
    // Get conversation participants for this message
    const participants = await prisma.conversationParticipant.findMany({
      where: { conversationId: message.conversationId },
    });

    // Create delivery records for each recipient
    const deliveryRecords = participants
      .filter((participant) => participant.userId !== message.senderId)
      .map((participant) => ({
        messageId: message.id,
        userId: participant.userId,
        status:
          Math.random() > 0.3 ? MessageStatus.READ : MessageStatus.DELIVERED,
        deliveredAt: new Date(message.createdAt.getTime() + 1000), // 1 second after message
        readAt:
          Math.random() > 0.3
            ? new Date(message.createdAt.getTime() + Math.random() * 3600000)
            : null,
      }));

    if (deliveryRecords.length > 0) {
      await prisma.messageDelivery.createMany({
        data: deliveryRecords,
      });
    }
  }

  // Create sample messages (old system - for backward compatibility)
  console.log('Creating legacy messages...');
  await Promise.all([
    prisma.message.create({
      data: {
        content:
          'Thank you for your application. Could you provide some examples of your previous work?',
        userId: requesters[0].id,
        requesterId: requesterIds[0]!,
        projectId: projects[0].id,
        appliedProposalsId: applications[0].id,
        isActive: true,
      },
    }),
    prisma.message.create({
      data: {
        content:
          'I have attached my portfolio with previous image classification projects.',
        userId: workers[0].id,
        workerId: workerIds[0]!,
        projectId: projects[0].id,
        appliedProposalsId: applications[0].id,
        isActive: true,
      },
    }),
    prisma.message.create({
      data: {
        content: 'When can you start working on this project?',
        userId: requesters[2].id,
        requesterId: requesterIds[2]!,
        projectId: projects[2].id,
        appliedProposalsId: applications[2].id,
        isActive: true,
      },
    }),
    prisma.message.create({
      data: {
        content:
          'I can start immediately. I will begin with the project setup and architecture planning.',
        userId: workers[3].id,
        workerId: workerIds[3]!,
        projectId: projects[2].id,
        appliedProposalsId: applications[2].id,
        isActive: true,
      },
    }),
    prisma.message.create({
      data: {
        content: 'What is your hourly rate for this project?',
        userId: requesters[1].id,
        requesterId: requesterIds[1]!,
        projectId: projects[1].id,
        appliedProposalsId: applications[1].id,
        isActive: true,
      },
    }),
    prisma.message.create({
      data: {
        content:
          'I can work for $25/hour as specified in the project. I am flexible with the schedule.',
        userId: workers[1].id,
        workerId: workerIds[1]!,
        projectId: projects[1].id,
        appliedProposalsId: applications[1].id,
        isActive: true,
      },
    }),
  ]);

  // Create sample notifications
  console.log('Creating notifications...');
  await Promise.all([
    // Worker notifications
    prisma.notification.create({
      data: {
        type: NotificationType.PROPOSAL_VIEWED,
        title: 'Your Proposal Was Viewed',
        message:
          'ObjectWays Japan viewed your proposal for Image Classification Project',
        status: NotificationStatus.UNREAD,
        userId: workers[0].id,
        workerId: workerIds[0]!,
        projectId: projects[0].id,
        appliedProposalsId: applications[0].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PROPOSAL_ACCEPTED,
        title: 'Proposal Accepted!',
        message: 'Your proposal for React Web Application has been accepted!',
        status: NotificationStatus.UNREAD,
        userId: workers[3].id,
        workerId: workerIds[3]!,
        projectId: projects[2].id,
        appliedProposalsId: applications[2].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PROPOSAL_REJECTED,
        title: 'Proposal Status Update',
        message: 'Your proposal for React Web Application was not selected',
        status: NotificationStatus.READ,
        userId: workers[4].id,
        workerId: workerIds[4]!,
        projectId: projects[2].id,
        appliedProposalsId: applications[5].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PROJECT_UPDATED,
        title: 'Project Updated',
        message:
          'The Image Classification Project has been updated with new requirements',
        status: NotificationStatus.UNREAD,
        userId: workers[0].id,
        workerId: workerIds[0]!,
        projectId: projects[0].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PAYMENT_RECEIVED,
        title: 'Payment Received',
        message: 'You received a payment of $500 for completed project',
        status: NotificationStatus.UNREAD,
        userId: workers[3].id,
        workerId: workerIds[3]!,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.VERIFICATION_STATUS_CHANGED,
        title: 'Verification Status Updated',
        message: 'Your ID verification has been approved!',
        status: NotificationStatus.UNREAD,
        userId: workers[2].id,
        workerId: workerIds[2]!,
        isActive: true,
      },
    }),
    // Requester notifications
    prisma.notification.create({
      data: {
        type: NotificationType.NEW_PROPOSAL,
        title: 'New Proposal Received',
        message: 'Alex Smith applied to your Image Classification Project',
        status: NotificationStatus.UNREAD,
        userId: requesters[0].id,
        requesterId: requesterIds[0]!,
        projectId: projects[0].id,
        appliedProposalsId: applications[0].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.NEW_PROPOSAL,
        title: 'New Proposal Received',
        message: 'Sarah Johnson applied to your React Web Application project',
        status: NotificationStatus.READ,
        userId: requesters[2].id,
        requesterId: requesterIds[2]!,
        projectId: projects[2].id,
        appliedProposalsId: applications[2].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PROPOSAL_WITHDRAWN,
        title: 'Proposal Withdrawn',
        message: 'A worker withdrew their proposal from your project',
        status: NotificationStatus.UNREAD,
        userId: requesters[1].id,
        requesterId: requesterIds[1]!,
        projectId: projects[1].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.WORKER_MESSAGE,
        title: 'New Message from Worker',
        message:
          'You have a new message from Alex Smith regarding your project',
        status: NotificationStatus.UNREAD,
        userId: requesters[0].id,
        requesterId: requesterIds[0]!,
        projectId: projects[0].id,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PROJECT_COMPLETED,
        title: 'Project Completed',
        message:
          'Your React Web Application project has been completed successfully!',
        status: NotificationStatus.UNREAD,
        userId: requesters[2].id,
        requesterId: requesterIds[2]!,
        projectId: projects[2].id,
        isActive: true,
      },
    }),
    // System notifications
    prisma.notification.create({
      data: {
        type: NotificationType.MARKETPLACE_NEWS,
        title: 'New Feature Available',
        message: "We've added batch project creation and advanced filtering!",
        status: NotificationStatus.UNREAD,
        userId: workers[0].id,
        workerId: workerIds[0]!,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.SYSTEM_UPDATE,
        title: 'Platform Maintenance',
        message: 'Scheduled maintenance on Sunday, 2:00-4:00 AM UTC',
        status: NotificationStatus.UNREAD,
        userId: requesters[0].id,
        requesterId: requesterIds[0]!,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.PAYMENT_ISSUE,
        title: 'Payment Issue Detected',
        message:
          'There was an issue with your recent payment. Please check your payment method.',
        status: NotificationStatus.UNREAD,
        userId: requesters[2].id,
        requesterId: requesterIds[2]!,
        isActive: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: NotificationType.ACCOUNT_ALERT,
        title: 'Account Security Alert',
        message:
          'New login detected from an unrecognized device. Please verify if this was you.',
        status: NotificationStatus.UNREAD,
        userId: workers[1].id,
        workerId: workerIds[1]!,
        isActive: true,
      },
    }),
  ]);

  console.log('Seed completed successfully!');
  console.log(`Created ${requesters.length} requesters`);
  console.log(`Created ${workers.length} workers`);
  console.log(`Created ${projects.length} projects`);
  console.log(`Created ${applications.length} applications`);
  console.log(`Created ${contracts.length} contracts`);
  console.log(`Created ${contractPayments.length} contract payments`);
  console.log(`Created ${milestones.length} milestones`);
  console.log(`Created ${conversations.length} conversations`);
  console.log(`Created ${chatMessages.length} chat messages`);
  console.log('Created user presence and chat settings for all users');
  console.log(
    'Created sample files, messages, notifications, and hired history'
  );
  console.log('\nTest Accounts:');
  console.log('Admin: admin@objectways.com / Admin123!');
  console.log('Requester: hiroaki@objectways.com / Requester123!');
  console.log('Worker: alex@objectways.com / Worker123!');
}

main()
  .catch((e) => {
    console.error('Error seeding the database:', e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect().catch((e) => {
      console.error('Error disconnecting from the database:', e);
    });
  });
