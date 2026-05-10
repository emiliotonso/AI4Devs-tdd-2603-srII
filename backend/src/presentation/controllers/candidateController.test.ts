import { addCandidateController } from './candidateController';
import { Request, Response } from 'express';

// Mock the service layer
jest.mock('../../application/services/candidateService');

import { addCandidate } from '../../application/services/candidateService';

const mockAddCandidate = addCandidate as jest.MockedFunction<typeof addCandidate>;

function mockRes(): Response {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

function mockReq(body: any): Request {
  return { body } as Request;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addCandidateController', () => {
  it('returns 201 with candidate on success', async () => {
    const candidate = { id: 1, firstName: 'Albert', lastName: 'Saelices', email: 'albert@example.com', phone: null, address: null };
    mockAddCandidate.mockResolvedValue(candidate);

    const req = mockReq({ firstName: 'Albert', lastName: 'Saelices', email: 'albert@example.com' });
    const res = mockRes();

    await addCandidateController(req, res);

    expect(mockAddCandidate).toHaveBeenCalledWith(req.body);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Candidate added successfully',
      data: candidate,
    });
  });

  it('returns 400 with Error message on validation failure', async () => {
    mockAddCandidate.mockRejectedValue(new Error('Invalid email'));

    const req = mockReq({ firstName: 'Test', email: 'bad' });
    const res = mockRes();

    await addCandidateController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Error adding candidate',
      error: 'Invalid email',
    });
  });

  it('returns 400 with "Unknown error" for non-Error throws', async () => {
    mockAddCandidate.mockRejectedValue('string error');

    const req = mockReq({});
    const res = mockRes();

    await addCandidateController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Error adding candidate',
      error: 'Unknown error',
    });
  });

  it('returns 400 with email duplicate message', async () => {
    mockAddCandidate.mockRejectedValue(new Error('The email already exists in the database'));

    const req = mockReq({ firstName: 'A', lastName: 'B', email: 'dup@example.com' });
    const res = mockRes();

    await addCandidateController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Error adding candidate',
      error: 'The email already exists in the database',
    });
  });
});
