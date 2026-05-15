import * as reservationService from '../services/reservationService.js';
import { apiResponse } from '../utils/helpers.js';
import prisma from '../config/database.js';

export const getReservations = async (req, res, next) => {
  try {
    const result = await reservationService.getReservations(req.query);
    res.json(apiResponse(true, result.reservations, 'Reservations retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};

export const createReservation = async (req, res, next) => {
  try {
    // Get memberId from authenticated user
    const userId = req.user.userId;
    const member = await prisma.member.findUnique({
      where: { userId },
    });
    
    if (!member) {
      return res.status(404).json(apiResponse(false, null, 'Member profile not found'));
    }
    
    const reservation = await reservationService.createReservation(req.body.bookId, member.id);
    res.status(201).json(apiResponse(true, reservation, 'Reservation created successfully'));
  } catch (error) {
    next(error);
  }
};

export const cancelReservation = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const member = await prisma.member.findUnique({
      where: { userId },
    });
    
    if (!member) {
      return res.status(404).json(apiResponse(false, null, 'Member profile not found'));
    }
    
    const reservation = await reservationService.cancelReservation(req.params.id, member.id);
    res.json(apiResponse(true, reservation, 'Reservation cancelled successfully'));
  } catch (error) {
    next(error);
  }
};

export const getBookQueue = async (req, res, next) => {
  try {
    const queue = await reservationService.getBookReservationQueue(req.params.bookId);
    res.json(apiResponse(true, queue, 'Reservation queue retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
