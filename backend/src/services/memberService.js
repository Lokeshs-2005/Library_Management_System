import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { generateMemberId, getPaginationParams, createPaginationMeta, addDays } from '../utils/helpers.js';

export const getMembers = async (filters = {}) => {
  const { page = 1, limit = 10, status, membershipType, search } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const where = {};
  
  if (status) {
    where.status = status;
  }
  
  if (membershipType) {
    where.membershipType = membershipType;
  }
  
  if (search) {
    where.OR = [
      { memberId: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }
  
  const [members, total] = await Promise.all([
    prisma.member.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        _count: {
          select: {
            loans: true,
            fines: { where: { status: 'UNPAID' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.member.count({ where }),
  ]);
  
  return {
    members,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

export const getMemberById = async (id) => {
  const member = await prisma.member.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      _count: {
        select: {
          loans: true,
          fines: { where: { status: 'UNPAID' } },
        },
      },
    },
  });
  
  if (!member) {
    throw new Error('Member not found');
  }
  
  return member;
};

export const createMember = async (memberData) => {
  const { name, email, password, membershipType, phone, address, expiryDate } = memberData;
  
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('Email already registered');
  }
  
  const passwordHash = await bcrypt.hash(password, 10);
  const memberId = generateMemberId();
  
  // Set default expiry date based on membership type
  let defaultExpiryDate = expiryDate;
  if (!defaultExpiryDate) {
    const daysToAdd = membershipType === 'STUDENT' ? 365 : membershipType === 'FACULTY' ? 730 : 180;
    defaultExpiryDate = addDays(new Date(), daysToAdd);
  }
  
  const member = await prisma.member.create({
    data: {
      memberId,
      membershipType,
      phone,
      address,
      expiryDate: defaultExpiryDate,
      user: {
        create: {
          name,
          email,
          passwordHash,
          role: 'MEMBER',
        },
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
  
  return member;
};

export const updateMember = async (id, memberData) => {
  const member = await prisma.member.findUnique({ where: { id } });
  
  if (!member) {
    throw new Error('Member not found');
  }
  
  const { name, email, phone, address, status, membershipType, expiryDate } = memberData;
  
  const updateData = {};
  if (phone !== undefined) updateData.phone = phone;
  if (address !== undefined) updateData.address = address;
  if (status !== undefined) updateData.status = status;
  if (membershipType !== undefined) updateData.membershipType = membershipType;
  if (expiryDate !== undefined) updateData.expiryDate = expiryDate;
  
  const updatedMember = await prisma.member.update({
    where: { id },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
  
  // Update user info if provided
  if (name || email) {
    await prisma.user.update({
      where: { id: member.userId },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
    });
  }
  
  return updatedMember;
};

export const deleteMember = async (id) => {
  const member = await prisma.member.findUnique({
    where: { id },
    include: {
      loans: { where: { status: 'ACTIVE' } },
      fines: { where: { status: 'UNPAID' } },
    },
  });
  
  if (!member) {
    throw new Error('Member not found');
  }
  
  if (member.loans.length > 0) {
    throw new Error('Cannot delete member with active loans');
  }
  
  if (member.fines.length > 0) {
    throw new Error('Cannot delete member with unpaid fines');
  }
  
  await prisma.user.delete({ where: { id: member.userId } });
  
  return true;
};

export const getMemberHistory = async (id, filters = {}) => {
  const { page = 1, limit = 10 } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const member = await prisma.member.findUnique({ where: { id } });
  if (!member) {
    throw new Error('Member not found');
  }
  
  const [loans, total] = await Promise.all([
    prisma.loan.findMany({
      where: { memberId: id },
      skip,
      take,
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            coverImage: true,
          },
        },
        fines: true,
      },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.loan.count({ where: { memberId: id } }),
  ]);
  
  return {
    loans,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};
