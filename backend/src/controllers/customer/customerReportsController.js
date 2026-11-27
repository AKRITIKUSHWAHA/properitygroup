import { prisma } from '../../config/db.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { buildDocumentDownloadUrl } from '../../utils/fileStorage.js';

/**
 * Customer Menu 9: My Reports (/customer/reports)
 */
export const getCustomerReports = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const userEmail = (req.user?.email || '').toLowerCase().trim();

    const rawReports = await prisma.job.findMany({
      where: {
        OR: [
          ...(userId ? [{ clientId: userId }] : []),
          ...(userEmail ? [{ clientEmail: userEmail }] : []),
        ],
        // Customer only sees report after QA approval: stage must be COMPLETE
        // and report PDF must exist and QA must be approved.
        stage: 'COMPLETE',
        reportPdfUrl: { not: null },
        qaApprovedAt: { not: null },
      },
      select: {
        id: true,
        reference: true,
        serviceType: true,
        propertyAddress: true,
        postcode: true,
        stage: true,
        inspectionDate: true,
        reportPdfUrl: true,
        reportGeneratedAt: true,
        qaApprovedAt: true,
        surveyor: {
          select: { name: true, surveyorProfile: true },
        },
        documents: {
          where: {
            type: 'REPORT_FINAL',
            visibleToCustomer: true,
          },
          select: { id: true, originalName: true, size: true, version: true, createdAt: true },
          orderBy: [{ version: 'desc' }, { createdAt: 'desc' }],
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const reports = rawReports.map((r) => {
      const latestDoc = r.documents?.[0] || null;
      return {
        ...r,
        documentId: latestDoc ? latestDoc.id : null,
        reportPdfUrl: latestDoc ? buildDocumentDownloadUrl(latestDoc.id) : r.reportPdfUrl,
      };
    });

    return ApiResponse.success(res, { reports, total: reports.length });
  } catch (error) {
    next(error);
  }
};
