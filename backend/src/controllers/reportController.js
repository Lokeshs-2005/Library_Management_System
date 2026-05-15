import * as reportService from '../services/reportService.js';
import { apiResponse } from '../utils/helpers.js';

export const getDashboard = async (req, res, next) => {
  try {
    const stats = await reportService.getDashboardStats();
    res.json(apiResponse(true, stats, 'Dashboard stats retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getTopBooks = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const topBooks = await reportService.getTopBooks(parseInt(limit));
    res.json(apiResponse(true, topBooks, 'Top books retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getOverdueReport = async (req, res, next) => {
  try {
    const report = await reportService.getOverdueReport();
    res.json(apiResponse(true, report, 'Overdue report retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getFineRevenue = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getFineRevenueReport(startDate, endDate);
    res.json(apiResponse(true, report, 'Fine revenue report retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getNewMembers = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getNewMembersReport(startDate, endDate);
    res.json(apiResponse(true, report, 'New members report retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getBorrowingTrends = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const trends = await reportService.getBorrowingTrends(parseInt(days));
    res.json(apiResponse(true, trends, 'Borrowing trends retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
