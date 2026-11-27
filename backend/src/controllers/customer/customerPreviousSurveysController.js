import { prisma } from '../../config/db.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { buildDocumentDownloadUrl } from '../../utils/fileStorage.js';

/**
 * Customer Menu 14: Previous Surveys (/customer/previous-surveys)
 * Past Inspection History & Archived Reports
 */
export const getPreviousSurveys = async (req, res, next) => {
  try {
    const userId = req.user?.id ? Number(req.user.id) : null;
    const userEmail = (req.user?.email || '').toLowerCase().trim();

    if (!userId && !userEmail) {
      return ApiResponse.success(res, { previousSurveys: [], total: 0 });
    }

    const orClauses = [];
    if (userId) orClauses.push({ clientId: userId });
    if (userEmail) orClauses.push({ clientEmail: userEmail });

    const previousSurveys = await prisma.job.findMany({
      where: {
        OR: orClauses,
        stage: 'COMPLETE',
      },
      select: {
        id: true,
        reference: true,
        serviceType: true,
        propertyAddress: true,
        postcode: true,
        inspectionDate: true,
        reportPdfUrl: true,
        reportGeneratedAt: true,
        surveyor: {
          select: { name: true, surveyorProfile: true },
        },
        invoices: {
          select: { invoiceNumber: true, total: true, status: true, paidAt: true },
        },
        documents: {
          where: {
            type: 'REPORT_FINAL',
            visibleToCustomer: true,
          },
          select: { id: true },
          orderBy: [{ version: 'desc' }, { createdAt: 'desc' }],
          take: 1,
        },
      },
      orderBy: { inspectionDate: 'desc' },
    });

    const formatted = previousSurveys.map((s) => {
      const latestDoc = s.documents?.[0] || null;
      return {
        ...s,
        documentId: latestDoc ? latestDoc.id : null,
        reportPdfUrl: latestDoc ? buildDocumentDownloadUrl(latestDoc.id) : s.reportPdfUrl,
      };
    });

    return ApiResponse.success(res, {
      previousSurveys: formatted,
      total: formatted.length,
    });
  } catch (error) {
    next(error);
  }
};

