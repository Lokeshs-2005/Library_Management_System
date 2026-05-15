import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import redis from '../config/redis.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export const register = async (userData) => {
  const { name, email, password, role = 'MEMBER' } = userData;
  
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('Email already registered');
  }
  
  const passwordHash = await bcrypt.hash(password, 10);
  
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
  
  return user;
};

export const login = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    throw new Error('Invalid credentials');
  }
  
  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  
  if (!isValidPassword) {
    throw new Error('Invalid credentials');
  }
  
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  
  const refreshToken = jwt.sign(
    { userId: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
  
  // Store refresh token in Redis
  await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);
  
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

export const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    
    const storedToken = await redis.get(`refresh:${decoded.userId}`);
    if (storedToken !== refreshToken) {
      throw new Error('Invalid refresh token');
    }
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true },
    });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    return { accessToken };
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

export const logout = async (userId, accessToken) => {
  // Blacklist the access token
  await redis.set(`blacklist:${accessToken}`, '1', 'EX', 15 * 60);
  
  // Remove refresh token
  await redis.del(`refresh:${userId}`);
  
  return true;
};

export const updateProfile = async (userId, updateData) => {
  const { name, phone, address } = updateData;
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { member: true },
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Update user name
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { name },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      member: {
        select: {
          id: true,
          memberId: true,
          membershipType: true,
          phone: true,
          address: true,
          status: true,
        },
      },
    },
  });
  
  // Update member info if user is a member
  if (user.member && (phone !== undefined || address !== undefined)) {
    await prisma.member.update({
      where: { id: user.member.id },
      data: {
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
      },
    });
    
    // Fetch updated member data
    const updatedMember = await prisma.member.findUnique({
      where: { id: user.member.id },
      select: {
        id: true,
        memberId: true,
        membershipType: true,
        phone: true,
        address: true,
        status: true,
      },
    });
    
    updatedUser.member = updatedMember;
  }
  
  return updatedUser;
};

export const changePassword = async (userId, passwordData) => {
  const { currentPassword, newPassword } = passwordData;
  
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Verify current password
  const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
  
  if (!isValidPassword) {
    throw new Error('Current password is incorrect');
  }
  
  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 10);
  
  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newPasswordHash },
  });
  
  // Invalidate all existing sessions
  await redis.del(`refresh:${userId}`);
  
  return true;
};
