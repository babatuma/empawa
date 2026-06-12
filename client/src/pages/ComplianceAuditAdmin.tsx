import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  FileCheck, 
  CheckCircle, 
  AlertTriangle,
  XCircle,
  Eye,
  Download,
  Calendar,
  Shield,
  Scale,
  Building2
} from 'lucide-react';

interface ComplianceCheck {
  id: number;
  framework: 'GDPR' | 'BOG' | 'FINTRAC' | 'AMLA' | 'DATA_PROTECTION';
  requirement: string;
  status: 'compliant' | 'partial' | 'non_compliant' | 'pending';
  lastChecked: string;
  nextDue: string;
  responsible: string;
  evidence: string[];
}

interface AuditReport {
  id: number;
  type: 'compliance' | 'financial' | 'security' | 'operational';
  title: string;
  framework: string;
  status: 'draft' | 'in_progress' | 'completed' | 'submitted';
  auditor: string;
  startDate: string;
  endDate?: string;
  findings: number;
  criticalIssues: number;
}

export default function ComplianceAuditAdmin() {
  const [activeTab, setActiveTab] = useState('compliance');

  // Fetch compliance checks
  const { data: complianceChecks = [], isLoading: complianceLoading } = useQuery<ComplianceCheck[]>({
    queryKey: ['/api/admin/compliance/checks']
  });

  // Fetch audit reports
  const { data: auditReports = [], isLoading: reportsLoading } = useQuery<AuditReport[]>({
    queryKey: ['/api/admin/compliance/reports']
  });

  // Fetch compliance metrics
  const { data: metrics } = useQuery({
    queryKey: ['/api/admin/compliance/metrics']
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'completed':
        return 'default';
      case 'partial':
      case 'in_progress':
        return 'secondary';
      case 'non_compliant':
      case 'draft':
        return 'destructive';
      case 'pending':
      case 'submitted':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'completed':
        return <CheckCircle className="w-3 h-3" />;
      case 'partial':
      case 'in_progress':
        return <AlertTriangle className="w-3 h-3" />;
      case 'non_compliant':
        return <XCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getFrameworkIcon = (framework: string) => {
    switch (framework) {
      case 'GDPR':
        return <Shield className="w-4 h-4" />;
      case 'BOG':
      case 'FINTRAC':
        return <Building2 className="w-4 h-4" />;
      case 'AMLA':
      case 'DATA_PROTECTION':
        return <Scale className="w-4 h-4" />;
      default:
        return <FileCheck className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Compliance & Audit
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Ensure regulatory compliance across Ghana's financial and data protection laws
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <FileCheck className="w-4 h-4 mr-2" />
            New Audit
          </Button>
        </div>
      </div>

      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Compliance Score</div>
                <div className="text-xl font-bold">{(metrics as any)?.complianceScore || '92'}%</div>
                <div className="text-xs text-green-600">Excellent standing</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Pending Reviews</div>
                <div className="text-xl font-bold">{(metrics as any)?.pendingReviews || '8'}</div>
                <div className="text-xs text-yellow-600">Need attention</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-blue-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Active Audits</div>
                <div className="text-xl font-bold">{(metrics as any)?.activeAudits || auditReports.filter(r => r.status === 'in_progress').length}</div>
                <div className="text-xs text-blue-600">In progress</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-purple-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Next Due</div>
                <div className="text-xl font-bold">{(metrics as any)?.nextDueDays || '15'} days</div>
                <div className="text-xs text-purple-600">BOG Review</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compliance" data-testid="tab-compliance">
            Compliance Checks ({complianceChecks.length})
          </TabsTrigger>
          <TabsTrigger value="audits" data-testid="tab-audits">
            Audit Reports ({auditReports.length})
          </TabsTrigger>
        </TabsList>

        {/* Compliance Checks Tab */}
        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Regulatory Compliance Status</CardTitle>
              <CardDescription>Track compliance with Ghana's financial and data protection regulations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Framework</TableHead>
                    <TableHead>Requirement</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Responsible</TableHead>
                    <TableHead>Last Checked</TableHead>
                    <TableHead>Next Due</TableHead>
                    <TableHead>Evidence</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {complianceLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading compliance checks...
                      </TableCell>
                    </TableRow>
                  ) : complianceChecks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No compliance checks found
                      </TableCell>
                    </TableRow>
                  ) : (
                    complianceChecks.map((check) => (
                      <TableRow key={check.id} data-testid={`row-compliance-${check.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            {getFrameworkIcon(check.framework)}
                            <Badge variant="outline">{check.framework}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <div className="font-medium truncate">{check.requirement}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(check.status)} className="flex items-center space-x-1">
                            {getStatusIcon(check.status)}
                            <span>{check.status.replace('_', ' ')}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>{check.responsible}</TableCell>
                        <TableCell>{new Date(check.lastChecked).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(check.nextDue).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="text-sm">{check.evidence.length} documents</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-compliance-${check.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-update-compliance-${check.id}`}
                            >
                              Update
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Reports Tab */}
        <TabsContent value="audits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audit Reports</CardTitle>
              <CardDescription>Internal and external audit reports and findings</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Framework</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Auditor</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Findings</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportsLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading audit reports...
                      </TableCell>
                    </TableRow>
                  ) : auditReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No audit reports found
                      </TableCell>
                    </TableRow>
                  ) : (
                    auditReports.map((report) => (
                      <TableRow key={report.id} data-testid={`row-audit-${report.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{report.title}</div>
                            <div className="text-sm text-gray-500">ID: {report.id}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{report.type}</Badge>
                        </TableCell>
                        <TableCell>{report.framework}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(report.status)} className="flex items-center space-x-1">
                            {getStatusIcon(report.status)}
                            <span>{report.status.replace('_', ' ')}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>{report.auditor}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{new Date(report.startDate).toLocaleDateString()}</div>
                            {report.endDate && (
                              <div className="text-gray-500">- {new Date(report.endDate).toLocaleDateString()}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{report.findings} total</div>
                            {report.criticalIssues > 0 && (
                              <div className="text-red-600">{report.criticalIssues} critical</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-audit-${report.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-download-audit-${report.id}`}
                            >
                              <Download className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}