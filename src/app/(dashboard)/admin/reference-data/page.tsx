"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Globe,
  Building2,
  Briefcase,
  Users,
  FileText,
  Shield,
  Calendar,
  GraduationCap,
  DollarSign,
} from "lucide-react";

const referenceDataCategories = [
  {
    id: "countries",
    name: "Countries",
    icon: Globe,
    description: "Countries and regions for operations",
    count: 7,
  },
  {
    id: "sites",
    name: "Sites",
    icon: Building2,
    description: "Office locations and sites",
    count: 4,
  },
  {
    id: "directorates",
    name: "Directorates",
    icon: Building2,
    description: "Top-level organizational units",
    count: 5,
  },
  {
    id: "departments",
    name: "Departments",
    icon: Briefcase,
    description: "Departmental divisions",
    count: 13,
  },
  {
    id: "services",
    name: "Services",
    icon: Users,
    description: "Service units within departments",
    count: 12,
  },
  {
    id: "positions",
    name: "Positions",
    icon: Briefcase,
    description: "Job titles and positions",
    count: 20,
  },
  {
    id: "grades",
    name: "Grades",
    icon: GraduationCap,
    description: "Salary grades and levels",
    count: 5,
  },
  {
    id: "contractTypes",
    name: "Contract Types",
    icon: FileText,
    description: "Types of employment contracts",
    count: 5,
  },
  {
    id: "leaveTypes",
    name: "Leave Types",
    icon: Calendar,
    description: "Types of leave and absences",
    count: 6,
  },
  {
    id: "incidentTypes",
    name: "Incident Types",
    icon: Shield,
    description: "Health & safety incident categories",
    count: 6,
  },
  {
    id: "trainingCategories",
    name: "Training Categories",
    icon: GraduationCap,
    description: "Training course categories",
    count: 6,
  },
  {
    id: "exitReasons",
    name: "Exit Reasons",
    icon: Users,
    description: "Reasons for employee departures",
    count: 8,
  },
];

const sampleCountries = [
  { code: "SN", name: "Senegal", region: "West Africa", status: "Active" },
  { code: "KE", name: "Kenya", region: "East Africa", status: "Active" },
  { code: "CM", name: "Cameroon", region: "Central Africa", status: "Active" },
  { code: "MA", name: "Morocco", region: "North Africa", status: "Active" },
  { code: "ZA", name: "South Africa", region: "Southern Africa", status: "Active" },
  { code: "NG", name: "Nigeria", region: "West Africa", status: "Active" },
  { code: "CI", name: "Côte d'Ivoire", region: "West Africa", status: "Active" },
];

const samplePositions = [
  { code: "DG", title: "Directeur Général", grade: "Cadre Dirigeant", critical: true },
  { code: "DP", title: "Directeur des Programmes", grade: "Cadre Dirigeant", critical: true },
  { code: "DRH", title: "Directeur des RH", grade: "Cadre Dirigeant", critical: true },
  { code: "DAF", title: "Directeur Admin & Fin", grade: "Cadre Dirigeant", critical: true },
  { code: "CS", title: "Chef de Service", grade: "Cadre Supérieur", critical: false },
  { code: "CP", title: "Chargé de Programme", grade: "Cadre", critical: false },
  { code: "ASS", title: "Assistant", grade: "Employé Qualifié", critical: false },
];

const sampleContractTypes = [
  { code: "CDI", name: "Contrat à Durée Indéterminée", description: "Permanent contract" },
  { code: "CDD", name: "Contrat à Durée Déterminée", description: "Fixed-term contract" },
  { code: "CONS", name: "Consultant", description: "External consultant" },
  { code: "STAG", name: "Stagiaire", description: "Intern" },
  { code: "TEMP", name: "Temporaire", description: "Temporary worker" },
];

export default function ReferenceDataPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reference Data</h1>
          <p className="text-muted-foreground">
            Manage organizational reference data and settings
          </p>
        </div>
        <Button>
          Add New Item
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {referenceDataCategories.map((cat) => (
          <Card key={cat.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-muted">
                    <cat.icon className="h-4 w-4" />
                  </div>
                  <CardTitle className="text-sm">{cat.name}</CardTitle>
                </div>
                <Badge variant="secondary">{cat.count}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{cat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="countries">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="countries">Countries</TabsTrigger>
          <TabsTrigger value="positions">Positions</TabsTrigger>
          <TabsTrigger value="contractTypes">Contract Types</TabsTrigger>
          <TabsTrigger value="leaveTypes">Leave Types</TabsTrigger>
        </TabsList>

        <TabsContent value="countries" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Countries</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sampleCountries.map((country) => (
                    <TableRow key={country.code}>
                      <TableCell className="font-mono">{country.code}</TableCell>
                      <TableCell className="font-medium">{country.name}</TableCell>
                      <TableCell>{country.region}</TableCell>
                      <TableCell>
                        <Badge variant="default">{country.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="positions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Positions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Critical</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {samplePositions.map((pos) => (
                    <TableRow key={pos.code}>
                      <TableCell className="font-mono">{pos.code}</TableCell>
                      <TableCell className="font-medium">{pos.title}</TableCell>
                      <TableCell>{pos.grade}</TableCell>
                      <TableCell>
                        {pos.critical && (
                          <Badge variant="destructive">Critical</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contractTypes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Contract Types</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sampleContractTypes.map((type) => (
                    <TableRow key={type.code}>
                      <TableCell className="font-mono">{type.code}</TableCell>
                      <TableCell className="font-medium">{type.name}</TableCell>
                      <TableCell>{type.description}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaveTypes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Leave Types</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Max Days/Year</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono">ANN</TableCell>
                    <TableCell className="font-medium">Congé Annuel</TableCell>
                    <TableCell>30</TableCell>
                    <TableCell><Badge variant="default">Yes</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">MAL</TableCell>
                    <TableCell className="font-medium">Congé Maladie</TableCell>
                    <TableCell>Unlimited</TableCell>
                    <TableCell><Badge variant="default">Yes</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">MAT</TableCell>
                    <TableCell className="font-medium">Congé Maternité</TableCell>
                    <TableCell>98</TableCell>
                    <TableCell><Badge variant="default">Yes</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">PAT</TableCell>
                    <TableCell className="font-medium">Congé Paternité</TableCell>
                    <TableCell>10</TableCell>
                    <TableCell><Badge variant="default">Yes</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">PER</TableCell>
                    <TableCell className="font-medium">Permission d'absence</TableCell>
                    <TableCell>5</TableCell>
                    <TableCell><Badge variant="default">Yes</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">EXC</TableCell>
                    <TableCell className="font-medium">Congé Exceptionnel</TableCell>
                    <TableCell>Variable</TableCell>
                    <TableCell><Badge variant="secondary">Varies</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
