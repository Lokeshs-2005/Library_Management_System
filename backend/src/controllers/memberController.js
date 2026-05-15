import * as memberService from '../services/memberService.js';
import { apiResponse } from '../utils/helpers.js';

export const getMembers = async (req, res, next) => {
  try {
    const result = await memberService.getMembers(req.query);
    res.json(apiResponse(true, result.members, 'Members retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};

export const getMemberById = async (req, res, next) => {
  try {
    const member = await memberService.getMemberById(req.params.id);
    res.json(apiResponse(true, member, 'Member retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const createMember = async (req, res, next) => {
  try {
    const member = await memberService.createMember(req.body);
    res.status(201).json(apiResponse(true, member, 'Member created successfully'));
  } catch (error) {
    next(error);
  }
};

export const updateMember = async (req, res, next) => {
  try {
    const member = await memberService.updateMember(req.params.id, req.body);
    res.json(apiResponse(true, member, 'Member updated successfully'));
  } catch (error) {
    next(error);
  }
};

export const deleteMember = async (req, res, next) => {
  try {
    await memberService.deleteMember(req.params.id);
    res.json(apiResponse(true, null, 'Member deleted successfully'));
  } catch (error) {
    next(error);
  }
};

export const getMemberHistory = async (req, res, next) => {
  try {
    const result = await memberService.getMemberHistory(req.params.id, req.query);
    res.json(apiResponse(true, result.loans, 'History retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};
