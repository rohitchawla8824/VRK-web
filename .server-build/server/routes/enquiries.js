import { Router } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Enquiry } from '../models/Enquiry.js';
const router = Router();
const securityPlans = {
    monthly: { name: 'Monthly Plan', duration: '1 Month', durationMonths: 1, price: 3000, monthlyRate: 3000 },
    quarterly: { name: 'Quarterly Plan', duration: '3 Months', durationMonths: 3, price: 9000, monthlyRate: 3000 },
    'half-yearly': { name: 'Half-Yearly Plan', duration: '6 Months', durationMonths: 6, price: 18000, monthlyRate: 3000 },
    annual: { name: 'Annual Plan', duration: '12 Months', durationMonths: 12, price: 36000, monthlyRate: 3000 },
};
const enquiryInput = z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(20),
    email: z.union([z.string().trim().email().max(254), z.literal('')]).optional().transform((value) => value || ''),
    company: z.string().trim().max(120).optional().default(''),
    property: z.string().trim().min(2).max(80).optional().default(''),
    location: z.string().trim().min(2).max(250).optional().default(''),
    address: z.string().trim().min(2).max(250).optional(),
    cameras: z.union([
        z.literal(''),
        z.coerce.number().int().min(0).max(10000),
    ]).optional().transform((value) => value === '' ? undefined : value),
    service: z.string().trim().max(100).optional().default(''),
    message: z.string().trim().max(1500).optional().default(''),
    requirements: z.string().trim().max(1500).optional().default(''),
    planId: z.enum(['monthly', 'quarterly', 'half-yearly', 'annual']).optional(),
    duration: z.string().trim().optional(),
    price: z.number().optional(),
    consent: z.literal(true),
});
router.post('/', async (request, response, next) => {
    try {
        const parsed = enquiryInput.safeParse(request.body);
        if (!parsed.success) {
            response.status(400).json({ message: 'Please check the enquiry details and consent.' });
            return;
        }
        let trustedPlan = null;
        if (parsed.data.planId) {
            trustedPlan = securityPlans[parsed.data.planId];
            if (parsed.data.price !== trustedPlan.price || parsed.data.duration !== trustedPlan.duration) {
                response.status(400).json({ message: 'The selected plan or price is invalid.' });
                return;
            }
        }
        if (mongoose.connection.readyState !== 1) {
            response.status(503).json({ message: 'Enquiry service is temporarily unavailable.' });
            return;
        }
        const enquiry = new Enquiry({
            ...parsed.data,
            email: parsed.data.email || '',
            location: parsed.data.address || parsed.data.location,
            message: parsed.data.requirements || parsed.data.message,
            cameras: parsed.data.cameras ?? null,
            planName: trustedPlan?.name || '',
            planId: trustedPlan ? parsed.data.planId : '',
            duration: trustedPlan?.duration || '',
            price: trustedPlan?.price ?? null,
            monthlyRate: trustedPlan?.monthlyRate ?? null,
        });
        await enquiry.save();
        response.status(201).json({ message: 'Enquiry received.' });
    }
    catch (error) {
        next(error);
    }
});
export default router;
