import * as fineService from '../services/fineService.js';
import { apiResponse } from '../utils/helpers.js';

export const getFines = async (req, res, next) => {
  try {
    const result = await fineService.getFines(req.query);
    res.json(apiResponse(true, result.fines, 'Fines retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};

export const getMemberFines = async (req, res, next) => {
  try {
    const result = await fineService.getMemberFines(req.params.memberId);
    res.json(apiResponse(true, result, 'Member fines retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const payFine = async (req, res, next) => {
  try {
    const fine = await fineService.payFine(req.params.id, req.user.userId);
    res.json(apiResponse(true, fine, 'Fine paid successfully'));
  } catch (error) {
    next(error);
  }
};

export const waiveFine = async (req, res, next) => {
  try {
    const fine = await fineService.waiveFine(req.params.id, req.user.userId);
    res.json(apiResponse(true, fine, 'Fine waived successfully'));
  } catch (error) {
    next(error);
  }
};

export const getMyFines = async (req, res, next) => {
  try {
    const result = await fineService.getMyFines(req.user.userId, req.query);
    res.json(apiResponse(true, result.fines, 'My fines retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};
