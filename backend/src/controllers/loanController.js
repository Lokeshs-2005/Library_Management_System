import * as loanService from '../services/loanService.js';
import { apiResponse } from '../utils/helpers.js';

export const getLoans = async (req, res, next) => {
  try {
    const result = await loanService.getLoans(req.query);
    res.json(apiResponse(true, result.loans, 'Loans retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};

export const issueLoan = async (req, res, next) => {
  try {
    const loan = await loanService.issueLoan(req.body, req.user.userId);
    res.status(201).json(apiResponse(true, loan, 'Book issued successfully'));
  } catch (error) {
    next(error);
  }
};

export const returnLoan = async (req, res, next) => {
  try {
    const result = await loanService.returnLoan(req.params.id, req.user.userId);
    res.json(apiResponse(true, result, 'Book returned successfully'));
  } catch (error) {
    next(error);
  }
};

export const renewLoan = async (req, res, next) => {
  try {
    const loan = await loanService.renewLoan(req.params.id, req.user.userId);
    res.json(apiResponse(true, loan, 'Loan renewed successfully'));
  } catch (error) {
    next(error);
  }
};

export const getOverdueLoans = async (req, res, next) => {
  try {
    const loans = await loanService.getOverdueLoans();
    res.json(apiResponse(true, loans, 'Overdue loans retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getMyLoans = async (req, res, next) => {
  try {
    const result = await loanService.getMyLoans(req.user.userId, req.query);
    res.json(apiResponse(true, result.loans, 'My loans retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};
