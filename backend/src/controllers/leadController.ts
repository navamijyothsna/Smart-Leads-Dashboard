import { Request, Response, NextFunction } from 'express';
import Lead from '../models/Lead';
import { AuthRequest } from '../middlewares/authMiddleware';

export const createLead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { name, email, status, source } = req.body;
        const lead = await Lead.create({
            name,
            email,
            status,
            source,
            createdBy: req.user?._id,
        });
        res.status(201).json(lead);
    } catch (error) {
        next(error);
    }
};

export const getLeads = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { status, source, search, sort, page = '1', limit = '10' } = req.query;

        const query: any = {};

        if (status) query.status = status;
        if (source) query.source = source;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        const sortOption: any = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);

        const count = await Lead.countDocuments(query);
        const leads = await Lead.find(query)
            .sort(sortOption)
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .populate('createdBy', 'name email');

        res.json({
            leads,
            pagination: {
                total: count,
                page: pageNum,
                pages: Math.ceil(count / limitNum),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getLeadById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const lead = await Lead.findById(req.params.id).populate('createdBy', 'name email');
        if (!lead) {
            res.status(404);
            throw new Error('Lead not found');
        }
        res.json(lead);
    } catch (error) {
        next(error);
    }
};

export const updateLead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const lead = await Lead.findById(req.params.id);
        if (!lead) {
            res.status(404);
            throw new Error('Lead not found');
        }

        const updatedLead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedLead);
    } catch (error) {
        next(error);
    }
};

export const deleteLead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const lead = await Lead.findById(req.params.id);
        if (!lead) {
            res.status(404);
            throw new Error('Lead not found');
        }

        await lead.deleteOne();
        res.json({ message: 'Lead removed' });
    } catch (error) {
        next(error);
    }
};

export const exportLeadsCSV = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { status, source, search, sort } = req.query;
        const query: any = {};
        if (status) query.status = status;
        if (source) query.source = source;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        const sortOption: any = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

        const leads = await Lead.find(query).sort(sortOption).populate('createdBy', 'name email');

        const csvHeader = 'Name,Email,Status,Source,Created At\n';
        const csvRows = leads.map(l => `"${l.name}","${l.email}","${l.status}","${l.source}","${l.createdAt}"`).join('\n');
        const csvData = csvHeader + csvRows;

        res.header('Content-Type', 'text/csv');
        res.attachment('leads.csv');
        res.send(csvData);
    } catch (error) {
        next(error);
    }
};
