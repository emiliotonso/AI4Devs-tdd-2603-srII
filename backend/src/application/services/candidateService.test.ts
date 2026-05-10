import { addCandidate } from './candidateService';

// Mock all domain models with proper constructor behavior
jest.mock('../../domain/models/Candidate', () => {
  return {
    Candidate: jest.fn().mockImplementation((data: any) => ({
      id: data?.id,
      firstName: data?.firstName,
      lastName: data?.lastName,
      email: data?.email,
      phone: data?.phone,
      address: data?.address,
      education: data?.education || [],
      workExperience: data?.workExperience || [],
      resumes: data?.resumes || [],
      save: jest.fn(),
    })),
  };
});
jest.mock('../../domain/models/Education');
jest.mock('../../domain/models/WorkExperience');
jest.mock('../../domain/models/Resume');

import { Candidate } from '../../domain/models/Candidate';
import { Education } from '../../domain/models/Education';
import { WorkExperience } from '../../domain/models/WorkExperience';
import { Resume } from '../../domain/models/Resume';

const MockedCandidate = Candidate as jest.MockedClass<typeof Candidate>;
const MockedEducation = Education as jest.MockedClass<typeof Education>;
const MockedWorkExperience = WorkExperience as jest.MockedClass<typeof WorkExperience>;
const MockedResume = Resume as jest.MockedClass<typeof Resume>;

const validCandidateData = () => ({
  firstName: 'Albert',
  lastName: 'Saelices',
  email: 'albert@example.com',
  phone: '656874937',
  address: 'Calle Sant Dalmir 2, Barcelona',
  educations: [
    {
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
      endDate: '2010-12-26',
    },
  ],
  workExperiences: [
    {
      company: 'Coca Cola',
      position: 'SWE',
      description: 'Backend dev',
      startDate: '2011-01-13',
      endDate: '2013-01-17',
    },
  ],
  cv: {
    filePath: 'uploads/cv.pdf',
    fileType: 'application/pdf',
  },
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addCandidate', () => {
  it('creates candidate with full data including educations, experiences and cv', async () => {
    const data = validCandidateData();

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 42 });
    MockedCandidate.mockImplementation(() => candidateInstance);

    MockedEducation.prototype.save = jest.fn().mockResolvedValue({ id: 1 });
    MockedWorkExperience.prototype.save = jest.fn().mockResolvedValue({ id: 2 });
    MockedResume.prototype.save = jest.fn().mockResolvedValue({ id: 3 });

    const result = await addCandidate(data);

    expect(MockedCandidate).toHaveBeenCalledWith(data);
    expect(candidateInstance.save).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ id: 42 });
  });

  it('creates candidate without optional fields (no educations, experiences, cv)', async () => {
    const data = {
      firstName: 'Ana',
      lastName: 'García',
      email: 'ana@example.com',
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 1 });
    MockedCandidate.mockImplementation(() => candidateInstance);

    const result = await addCandidate(data);

    expect(MockedCandidate).toHaveBeenCalledWith(data);
    expect(candidateInstance.save).toHaveBeenCalledTimes(1);
    expect(MockedEducation).not.toHaveBeenCalled();
    expect(MockedWorkExperience).not.toHaveBeenCalled();
    expect(MockedResume).not.toHaveBeenCalled();
    expect(result).toEqual({ id: 1 });
  });

  it('creates candidate with educations but no workExperiences or cv', async () => {
    const data = {
      firstName: 'Ana',
      lastName: 'García',
      email: 'ana@example.com',
      educations: [
        { institution: 'UPM', title: 'Engineering', startDate: '2018-09-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 5 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedEducation.prototype.save = jest.fn().mockResolvedValue({ id: 10 });

    const result = await addCandidate(data);

    expect(candidateInstance.save).toHaveBeenCalled();
    expect(MockedEducation).toHaveBeenCalled();
    expect(MockedWorkExperience).not.toHaveBeenCalled();
    expect(MockedResume).not.toHaveBeenCalled();
    expect(result).toEqual({ id: 5 });
  });

  it('creates candidate with workExperiences but no educations or cv', async () => {
    const data = {
      firstName: 'Luis',
      lastName: 'Pérez',
      email: 'luis@example.com',
      workExperiences: [
        { company: 'Google', position: 'SRE', startDate: '2020-01-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 6 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedWorkExperience.prototype.save = jest.fn().mockResolvedValue({ id: 20 });

    const result = await addCandidate(data);

    expect(MockedCandidate).toHaveBeenCalled();
    expect(MockedWorkExperience).toHaveBeenCalled();
    expect(MockedEducation).not.toHaveBeenCalled();
    expect(MockedResume).not.toHaveBeenCalled();
    expect(result).toEqual({ id: 6 });
  });

  it('does not save cv when cv object is empty', async () => {
    const data = {
      firstName: 'Ana',
      lastName: 'García',
      email: 'ana@example.com',
      cv: {},
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 7 });
    MockedCandidate.mockImplementation(() => candidateInstance);

    await addCandidate(data);

    expect(MockedResume).not.toHaveBeenCalled();
  });

  it('sets candidateId on education after save', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      educations: [
        { institution: 'UPM', title: 'Engineering', startDate: '2018-09-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 99 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedEducation.prototype.save = jest.fn().mockResolvedValue({ id: 1 });

    await addCandidate(data);

    expect(MockedEducation).toHaveBeenCalledWith(data.educations[0]);
    const eduInstance = MockedEducation.mock.instances[0];
    expect(eduInstance.candidateId).toBe(99);
    expect(eduInstance.save).toHaveBeenCalled();
  });

  it('sets candidateId on workExperience after save', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      workExperiences: [
        { company: 'Google', position: 'SRE', startDate: '2020-01-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 88 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedWorkExperience.prototype.save = jest.fn().mockResolvedValue({ id: 1 });

    await addCandidate(data);

    const expInstance = MockedWorkExperience.mock.instances[0];
    expect(expInstance.candidateId).toBe(88);
    expect(expInstance.save).toHaveBeenCalled();
  });

  it('sets candidateId on resume after save', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      cv: { filePath: 'uploads/cv.pdf', fileType: 'application/pdf' },
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 77 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedResume.prototype.save = jest.fn().mockResolvedValue({ id: 1 });

    await addCandidate(data);

    const resumeInstance = MockedResume.mock.instances[0];
    expect(resumeInstance.candidateId).toBe(77);
    expect(resumeInstance.save).toHaveBeenCalled();
  });

  it('throws validation error for invalid data', async () => {
    const data = {
      firstName: '',
      lastName: 'García',
      email: 'invalid-email',
    };

    await expect(addCandidate(data)).rejects.toThrow();
  });

  it('throws "The email already exists" on P2002 Prisma error', async () => {
    const data = validCandidateData();

    const candidateInstance = new Candidate(data);
    const prismaError: any = new Error('Unique constraint failed');
    prismaError.code = 'P2002';
    candidateInstance.save = jest.fn().mockRejectedValue(prismaError);
    MockedCandidate.mockImplementation(() => candidateInstance);

    await expect(addCandidate(data)).rejects.toThrow('The email already exists in the database');
  });

  it('propagates generic Prisma errors', async () => {
    const data = validCandidateData();

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockRejectedValue(new Error('Connection refused'));
    MockedCandidate.mockImplementation(() => candidateInstance);

    await expect(addCandidate(data)).rejects.toThrow('Connection refused');
  });

  it('handles multiple educations correctly', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      educations: [
        { institution: 'UPM', title: 'Engineering', startDate: '2018-09-01' },
        { institution: 'UC3M', title: 'Master', startDate: '2022-09-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 10 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedEducation.prototype.save = jest.fn().mockResolvedValue({ id: 1 });

    await addCandidate(data);

    expect(MockedEducation).toHaveBeenCalledTimes(2);
  });

  it('handles multiple workExperiences correctly', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      workExperiences: [
        { company: 'Google', position: 'SRE', startDate: '2020-01-01' },
        { company: 'Meta', position: 'SWE', startDate: '2022-01-01' },
      ],
    };

    const candidateInstance = new Candidate(data);
    candidateInstance.save = jest.fn().mockResolvedValue({ id: 11 });
    MockedCandidate.mockImplementation(() => candidateInstance);
    MockedWorkExperience.prototype.save = jest.fn().mockResolvedValue({ id: 1 });

    await addCandidate(data);

    expect(MockedWorkExperience).toHaveBeenCalledTimes(2);
  });
});
