import { useEffect, useState, useRef } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, User, Phone, Map, Grid, Building2, Mail } from "lucide-react"; // icons
import { CalendarIcon, X, Check, Upload, FileSpreadsheet, Download, AlertCircle } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { FloatingLabelSelect, FloatingSelectItem } from "@/components/ui/floating-label-select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import type { Lead, LeadStage, LeadStatus, KAM, Client } from "@/data/mockData";
import { pipelineStages, businessEntities, businessTypes, products, initialClients, divisions, divisionZones } from "@/data/mockData";
import { ClientCreationModal } from "@/components/clients/ClientCreationModal";

interface LeadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (leadData: Omit<Lead, "id" | "createdAt" | "updatedAt" | "createdBy">) => void;
  onBulkSave?: (leads: Omit<Lead, "id" | "createdAt" | "updatedAt" | "createdBy">[]) => void;
  editingLead: Lead | null;
  kams: KAM[];
}


export function LeadModal({ open, onOpenChange, onSave, onBulkSave, editingLead, kams}: LeadModalProps) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [tempSelectedProducts, setTempSelectedProducts] = useState<string[]>([]);
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [activeTab, setActiveTab] = useState<string>("single");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clients, setClients] = useState<Client[]>(initialClients);

    const { hasPermission } = useAuth();

  const canAssignKAM =
    hasPermission('assign_leads') ||
    hasPermission('reassign_leads') ||
    hasPermission('manage_kams');


  const [formData, setFormData] = useState({
    name: "",
    company: "",
    contact: "",
    email: "",
    phone: "",
    department: "",
    division: "",
    area: "",
    title: "",
    stage: "new" as LeadStage,
    status: "in_progress" as LeadStatus,
    assignedKamId: "",
    expectedValue: 0,
    notes: "",
    businessEntity: "",
    businessType: "",
    clientId: "",
    clientAddress: "",
    clientLatitude: 0,
    clientLongitude: 0,
    zone: "",
  });

  useEffect(() => {
    if (editingLead) {
      const client = clients.find(c => c.id === editingLead.clientId);
      setFormData({
        name: editingLead.name,
        company: editingLead.company,
        contact: editingLead.contact,
        email: editingLead.email,
        phone: editingLead.phone,
        department: editingLead.department,
        division: editingLead.division,
        area: editingLead.area,
        title: editingLead.title,
        stage: editingLead.stage,
        status: editingLead.status,
        assignedKamId: editingLead.assignedKamId || "",
        expectedValue: editingLead.expectedValue,
        notes: editingLead.notes,
        businessEntity: client?.businessEntities?.[0] || "",
        businessType: client?.businessType || "",
        clientId: editingLead.clientId || "",
        clientAddress: client?.address || "",
        clientLatitude: client?.latitude || 0,
        clientLongitude: client?.longitude || 0,
        zone: "",
      });
      setSelectedProducts([]);
      setDeadline(undefined);
    } else {
      resetForm();
    }
  }, [editingLead, open, clients]);

  const resetForm = () => {
    setFormData({
      name: "",
      company: "",
      contact: "",
      email: "",
      phone: "",
      department: "",
      division: "",
      area: "",
      title: "",
      stage: "new",
      status: "in_progress",
      assignedKamId: "",
      expectedValue: 0,
      notes: "",
      businessEntity: "",
      businessType: "",
      clientId: "",
      clientAddress: "",
      clientLatitude: 0,
      clientLongitude: 0,
      zone: "",
    });
    setSelectedProducts([]);
    setDeadline(undefined);
  };

  const handleClientSelect = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setFormData({
        ...formData,
        clientId,
        company: client.name,
        contact: client.contact,
        phone: client.phone,
        email: client.email,
        clientAddress: client.address,
        clientLatitude: client.latitude || 0,
        clientLongitude: client.longitude || 0,
        division: client.division,
        area: client.zone,
      });
    }
  };

  const handleClientCreated = (newClient: Client) => {
  setClients(prev => [...prev, newClient]);
  setFormData(prev => ({
    ...prev,
    clientId: newClient.id,
    company: newClient.name,
    contact: newClient.contact,
    phone: newClient.phone,
    email: newClient.email,
    clientAddress: newClient.address,
    clientLatitude: newClient.latitude || 0,
    clientLongitude: newClient.longitude || 0,
    division: newClient.division,
    area: newClient.zone,
  }));
};


  const handleTempProductToggle = (productId: string) => {
    setTempSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleConfirmProducts = () => {
    setSelectedProducts(tempSelectedProducts);
    setProductDropdownOpen(false);
  };

  const handleOpenProductDropdown = () => {
    setTempSelectedProducts(selectedProducts);
    setProductDropdownOpen(true);
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(prev => prev.filter(id => id !== productId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const kamId = formData.assignedKamId === "unassigned" ? null : formData.assignedKamId;
    const selectedKam = kams.find((k) => k.id === kamId);
    const client = clients.find(c => c.id === formData.clientId);
    
    // Auto-generate name and title from client if not editing
    const leadName = editingLead ? formData.name : `${client?.name || 'New'} Lead`;
    const leadTitle = editingLead ? formData.title : `${formData.businessType || 'Business'} Opportunity`;
    
    onSave({
      ...formData,
      name: leadName,
      title: leadTitle,
      assignedKamId: kamId || null,
      assignedKamName: selectedKam?.name || null,
      attachments: editingLead?.attachments || [],
      businessEntity: formData.businessEntity,
      products: selectedProducts,
      assignedDate: kamId ? new Date().toISOString() : undefined,
    });
    onOpenChange(false);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const openCreateModal = () => {
  setIsClientModalOpen(true);
};



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.csv')) {
        toast.error("Please upload a CSV file");
        return;
      }
      setCsvFile(file);
      parseCsvFile(file);
    }
  };

  const parseCsvFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      const errors: string[] = [];
      const parsedLeads: any[] = [];
      
      // Required headers
      const requiredHeaders = ['business_entity', 'client', 'expected_revenue', 'stage'];
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
      
      if (missingHeaders.length > 0) {
        errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
        setCsvErrors(errors);
        setCsvPreview([]);
        return;
      }
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const row: any = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        
        // Validate row
        const rowErrors: string[] = [];
        
        if (!row.business_entity || !businessEntities.includes(row.business_entity)) {
          rowErrors.push(`Invalid business entity`);
        }
        
        const client = clients.find(c => c.name.toLowerCase() === row.client?.toLowerCase());
        if (!client) {
          rowErrors.push(`Client "${row.client}" not found`);
        }
        
        const revenue = parseFloat(row.expected_revenue);
        if (isNaN(revenue) || revenue < 0) {
          rowErrors.push(`Invalid expected revenue`);
        }
        
        const validStages = pipelineStages.map(s => s.id);
        if (!validStages.includes(row.stage)) {
          rowErrors.push(`Invalid stage. Use: ${validStages.join(', ')}`);
        }
        
        if (rowErrors.length > 0) {
          errors.push(`Row ${i}: ${rowErrors.join('; ')}`);
        }
        
        parsedLeads.push({
          ...row,
          rowNumber: i,
          client: client,
          hasErrors: rowErrors.length > 0,
          errorMessages: rowErrors,
        });
      }
      
      setCsvErrors(errors);
      setCsvPreview(parsedLeads);
    };
    reader.readAsText(file);
  };

  const handleBulkUpload = () => {
    if (!onBulkSave || csvPreview.length === 0) return;
    
    const validLeads = csvPreview.filter(row => !row.hasErrors);
    
    if (validLeads.length === 0) {
      toast.error("No valid leads to import");
      return;
    }
    
    const leadsToCreate = validLeads.map(row => {
      const productIds = row.products 
        ? row.products.split(';').map((p: string) => {
            const product = products.find(prod => prod.name.toLowerCase() === p.trim().toLowerCase());
            return product?.id;
          }).filter(Boolean)
        : [];
      
      return {
        name: `${row.client?.name || 'New'} Lead`,
        company: row.client?.name || '',
        contact: row.client?.contact || '',
        email: row.client?.email || '',
        phone: row.client?.phone || '',
        department: row.department || '',
        division: row.division || row.client?.division || '',
        area: row.zone || row.client?.zone || '',
        title: `${row.business_type || 'Business'} Opportunity`,
        status: 'in_progress' as LeadStatus,
        stage: row.stage as LeadStage,
        assignedKamId: null,
        assignedKamName: null,
        expectedValue: parseFloat(row.expected_revenue) || 0,
        notes: row.notes || '',
        attachments: [],
        businessEntity: row.business_entity,
        products: productIds,
        clientId: row.client?.id,
      };
    });
    
    onBulkSave(leadsToCreate);
    toast.success(`${leadsToCreate.length} leads imported successfully`);
    setCsvFile(null);
    setCsvPreview([]);
    setCsvErrors([]);
    onOpenChange(false);
  };

  const downloadTemplate = () => {
    const headers = ['business_entity', 'business_type', 'client', 'products', 'expected_revenue', 'stage', 'division', 'zone', 'notes'];
    const sampleRow = [
      businessEntities[0],
      businessTypes[0],
      clients[0]?.name || 'Client Name',
      products.slice(0, 2).map(p => p.name).join(';'),
      '50000',
      'new',
      divisions[0],
      divisionZones[divisions[0]]?.[0] || '',
      'Sample notes',
    ];
    
    const csv = [headers.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leads_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearCsvUpload = () => {
    setCsvFile(null);
    setCsvPreview([]);
    setCsvErrors([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
  <Drawer open={open} onOpenChange={onOpenChange} direction="right">
    <DrawerContent className="ml-auto h-full w-full max-w-3xl overflow-y-auto">
     <div className="p-6 space-y-6"> {/* Add padding + vertical spacing */}
     <DrawerHeader className="flex flex-row items-center justify-between w-full">
  <DrawerTitle className="flex-1">
    {editingLead ? "Edit Lead" : "Create New Lead"}
  </DrawerTitle>

  <DrawerClose asChild>
    <Button variant="ghost" size="icon" className="p-2 ml-2">
      <X className="h-5 w-5" />
    </Button>
  </DrawerClose>
</DrawerHeader>

        
        {!editingLead ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single">Single Lead</TabsTrigger>
              <TabsTrigger value="bulk">Bulk Upload (CSV)</TabsTrigger>
            </TabsList>
            
            <TabsContent value="single">
              <form onSubmit={handleSubmit} className="space-y-6">
  {/* Top Fields: Business Entity, Business Type */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <FloatingLabelSelect
  label="Business Entity *"
  value={formData.businessEntity}
  onValueChange={(value) => setFormData({ ...formData, businessEntity: value })}
>
  {businessEntities.map((entity) => (
    <FloatingSelectItem key={entity} value={entity}>
      {entity}
    </FloatingSelectItem>
  ))}
</FloatingLabelSelect>


    <FloatingLabelSelect
      label="Business Type *"
      value={formData.businessType}
      onValueChange={(value) => setFormData({ ...formData, businessType: value })}
    >
      {businessTypes.map((type) => (
        <FloatingSelectItem key={type} value={type}>
          {type}
        </FloatingSelectItem>
      ))}
    </FloatingLabelSelect>
  </div>

  <div className="flex flex-col md:flex-row gap-2">
  {/* Select Products */}
 <div className="relative flex-1">
  {/* Floating Label */}
  <span
    className={cn(
      "absolute left-3 top-3 text-xs text-muted-foreground transition-all pointer-events-none",
      (selectedProducts.length > 0 || productDropdownOpen) &&
        "top-1 text-[10px] text-primary"
    )}
  >
    Select Products *
  </span>

  <Popover open={productDropdownOpen} onOpenChange={(open) => {
    if (open) handleOpenProductDropdown();
    else setProductDropdownOpen(false);
  }}>
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        role="combobox"
        className={cn(
          "w-full justify-between font-normal h-12 pt-4 pb-1 text-left",
          selectedProducts.length === 0 && "text-muted-foreground"
        )}
      >
        {selectedProducts.length > 0 
          ? `${selectedProducts.length} product(s) selected`
          : ""}
      </Button>
    </PopoverTrigger>

    <PopoverContent className="w-full min-w-[300px] p-0" align="start">
      <div className="max-h-60 overflow-y-auto p-2">
        {products.map((product) => (
          <div
            key={product.id}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer hover:bg-accent",
              tempSelectedProducts.includes(product.id) && "bg-accent"
            )}
            onClick={() => handleTempProductToggle(product.id)}
          >
            <div className={cn(
              "h-4 w-4 border rounded flex items-center justify-center",
              tempSelectedProducts.includes(product.id) ? "bg-primary border-primary" : "border-input"
            )}>
              {tempSelectedProducts.includes(product.id) && (
                <Check className="h-3 w-3 text-primary-foreground" />
              )}
            </div>
            <span className="text-sm">{product.name}</span>
          </div>
        ))}
      </div>
      <div className="border-t p-2">
        <Button type="button" size="sm" className="w-full" onClick={handleConfirmProducts}>
          <Check className="h-4 w-4 mr-2" /> Confirm Selection ({tempSelectedProducts.length})
        </Button>
      </div>
    </PopoverContent>
  </Popover>
</div>


  {/* Select Client */}
  <div className="flex-1">
    <FloatingLabelSelect
      label="Select Client *"
      value={formData.clientId}
      onValueChange={handleClientSelect}
    >
      {clients.map((client) => (
        <FloatingSelectItem key={client.id} value={client.id}>
          {client.name}
        </FloatingSelectItem>
      ))}
    </FloatingLabelSelect>
  </div>

  {/* Add Client Button */}
  <div className="flex items-end">
    <Button
      type="button"
      onClick={openCreateModal}
      className="flex items-center gap-2 h-12 w-full md:w-auto"
    >
      <Plus className="h-4 w-4" /> Add Client
    </Button>
  </div>
</div>
  {/* Map + Client Info Card (side by side) */}
  
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {/* Map */}
    <div className="flex flex-col h-full space-y-2">
      
      <div className="flex-1 w-full min-h-[200px] bg-muted rounded-lg border flex items-center justify-center">
        {formData.clientLatitude && formData.clientLongitude ? (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Map Location</p>
            <p className="text-xs">Lat: {formData.clientLatitude.toFixed(4)}, Lng: {formData.clientLongitude.toFixed(4)}</p>
            <p className="text-xs text-muted-foreground mt-2">(Google Maps placeholder)</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a client to view map location</p>
        )}
      </div>
    </div>

    {/* Client Info Card */}
    {/* Client Info Card */}
<Card className="border border-muted-foreground/20 bg-muted/5 flex-1 h-full p-4 flex flex-col">
  <CardHeader className="p-0 mb-2"> {/* remove default padding */}
    <CardTitle className="text-sm font-medium flex items-center gap-1 m-0">
      <Grid className="w-4 h-4" /> Client Information
    </CardTitle>
  </CardHeader>

  <CardContent className="space-y-3 flex-1">
    {/* Client Name / Company */}
    {formData.company && (
      <div className="flex items-center gap-3">
        <Building2 className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium truncate">{formData.company}</span>
      </div>
    )}


    {/* Contact Person */}
    {formData.contact && (
      <div className="flex items-center gap-3">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm truncate">{formData.contact}</span>
      </div>
    )}

    {/* Phone */}
    {formData.phone && (
      <div className="flex items-center gap-3">
        <Phone className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm truncate">{formData.phone}</span>
      </div>
    )}

    {/* Email */}
    {formData.email && (
      <div className="flex items-center gap-3">
        <Mail className="h-4 w-4 text-primary" />
        <a
          href={`mailto:${formData.email}`}
          className="text-sm text-primary hover:underline truncate"
        >
          {formData.email}
        </a>
      </div>
    )}

    {/* Address */}
    {formData.clientAddress && (
      <div className="flex items-center gap-3">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm truncate">{formData.clientAddress}</span>
      </div>
    )}

    {/* Division */}
    {formData.division && (
      <div className="flex items-center gap-3">
        <Map className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm truncate">{formData.division}</span>
      </div>
    )}

    {/* Zone */}
    {formData.area && (
      <div className="flex items-center gap-3">
        <Map className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm truncate">{formData.area}</span>
      </div>
    )}
  </CardContent>
</Card>

  </div>

  {/* Remaining Fields */}
  
    <FloatingLabelInput
      label="Expected Revenue (৳) *"
      type="number"
      value={formData.expectedValue.toString()}
      onChange={(e) => setFormData({ ...formData, expectedValue: Number(e.target.value) })}
      min={0}
      required
    />

    <FloatingLabelSelect
      label="Stage *"
      value={formData.stage}
      onValueChange={(value) => setFormData({ ...formData, stage: value as LeadStage })}
    >
      {pipelineStages.map((stage) => (
        <FloatingSelectItem key={stage.id} value={stage.id}>{stage.name}</FloatingSelectItem>
      ))}
    </FloatingLabelSelect>

<div
  className={cn(
    "space-y-2",
    canAssignKAM ? "col-span-1" : "col-span-1 md:col-span-2"
  )}
>

  {/* Assign KAM (Supervisor only) */}
  {canAssignKAM && (
    <FloatingLabelSelect
      label="Assign KAM"
      value={formData.assignedKamId || "unassigned"}
      onValueChange={(value) =>
        setFormData({
          ...formData,
          assignedKamId: value === "unassigned" ? "" : value,
        })
      }
    >
      <FloatingSelectItem value="unassigned">Unassigned</FloatingSelectItem>
      {kams.map((kam) => (
        <FloatingSelectItem key={kam.id} value={kam.id}>
          {kam.name}
        </FloatingSelectItem>
      ))}
    </FloatingLabelSelect>
  )}

  {/* Lead Deadline */}
  <div
    className={cn(
      "space-y-2",
      !canAssignKAM ? "col-span-1 md:col-span-2" : ""
    )}
  >
    <Label className="text-xs text-primary font-medium">Lead Deadline *</Label>
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal h-12",
            !deadline && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {deadline ? format(deadline, "PPP") : <span>Pick a deadline</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={deadline}
          onSelect={setDeadline}
          initialFocus
          className="pointer-events-auto"
          disabled={(date) => date < new Date()}
        />
      </PopoverContent>
    </Popover>
  </div>
</div>


  <DrawerFooter className="gap-2">
    <DrawerClose asChild>
      <Button variant="outline">Cancel</Button>
    </DrawerClose>
    <Button type="submit">{editingLead ? "Update Lead" : "Create Lead"}</Button>
  </DrawerFooter>
</form>


            </TabsContent>
            
            <TabsContent value="bulk" className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Upload a CSV file to create multiple leads at once
                </p>
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>
              
              <div 
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
                  csvFile ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {csvFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <FileSpreadsheet className="h-10 w-10 text-primary" />
                    <p className="font-medium">{csvFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {csvPreview.length} lead(s) found
                    </p>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); clearCsvUpload(); }}>
                      <X className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <p className="font-medium">Click to upload CSV file</p>
                    <p className="text-sm text-muted-foreground">
                      or drag and drop
                    </p>
                  </div>
                )}
              </div>
              
              {csvErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1">
                      {csvErrors.slice(0, 5).map((error, i) => (
                        <li key={i} className="text-sm">{error}</li>
                      ))}
                      {csvErrors.length > 5 && (
                        <li className="text-sm">...and {csvErrors.length - 5} more errors</li>
                      )}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
              
              {csvPreview.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-muted px-4 py-2 text-sm font-medium">
                    Preview ({csvPreview.filter(r => !r.hasErrors).length} valid / {csvPreview.length} total)
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-4 py-2 text-left">Row</th>
                          <th className="px-4 py-2 text-left">Client</th>
                          <th className="px-4 py-2 text-left">Business Entity</th>
                          <th className="px-4 py-2 text-left">Revenue</th>
                          <th className="px-4 py-2 text-left">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {csvPreview.map((row, i) => (
                          <tr key={i} className={cn(row.hasErrors && "bg-destructive/10")}>
                            <td className="px-4 py-2">{row.rowNumber}</td>
                            <td className="px-4 py-2">{row.client?.name || row.client_name || '-'}</td>
                            <td className="px-4 py-2">{row.business_entity}</td>
                            <td className="px-4 py-2">৳{row.expected_revenue}</td>
                            <td className="px-4 py-2">
                              {row.hasErrors ? (
                                <Badge variant="destructive">Error</Badge>
                              ) : (
                                <Badge variant="outline" className="text-green-600 border-green-600">Valid</Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
                <DrawerFooter className="gap-2">
                <DrawerClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DrawerClose>

                <Button
                  type="button"
                  onClick={handleBulkUpload}
                  disabled={!csvFile || csvPreview.filter(r => !r.hasErrors).length === 0}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import {csvPreview.filter(r => !r.hasErrors).length} Lead(s)
                </Button>
              </DrawerFooter>

            </TabsContent>
          </Tabs>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {/* Business Entity */}
              <FloatingLabelSelect
                label="Business Entity *"
                value={formData.businessEntity}
                onValueChange={(value) => setFormData({ ...formData, businessEntity: value })}
              >
                {businessEntities.map((entity) => (
                  <FloatingSelectItem key={entity} value={entity}>
                    {entity}
                  </FloatingSelectItem>
                ))}
              </FloatingLabelSelect>

              {/* Business Type */}
              <FloatingLabelSelect
                label="Business Type *"
                value={formData.businessType}
                onValueChange={(value) => setFormData({ ...formData, businessType: value })}
              >
                {businessTypes.map((type) => (
                  <FloatingSelectItem key={type} value={type}>
                    {type}
                  </FloatingSelectItem>
                ))}
              </FloatingLabelSelect>

              {/* Products Multi-Select */}
              <div className="space-y-2 col-span-1 md:col-span-2">
                <Label className="text-xs text-primary font-medium">Select Products *</Label>
                <Popover open={productDropdownOpen} onOpenChange={(open) => {
                  if (open) {
                    handleOpenProductDropdown();
                  } else {
                    setProductDropdownOpen(false);
                  }
                }}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between font-normal h-12"
                    >
                      {selectedProducts.length > 0 
                        ? `${selectedProducts.length} product(s) selected`
                        : "Select products"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full min-w-[300px] p-0" align="start">
                    <div className="max-h-60 overflow-y-auto p-2">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer hover:bg-accent",
                            tempSelectedProducts.includes(product.id) && "bg-accent"
                          )}
                          onClick={() => handleTempProductToggle(product.id)}
                        >
                          <div className={cn(
                            "h-4 w-4 border rounded flex items-center justify-center",
                            tempSelectedProducts.includes(product.id) 
                              ? "bg-primary border-primary" 
                              : "border-input"
                          )}>
                            {tempSelectedProducts.includes(product.id) && (
                              <Check className="h-3 w-3 text-primary-foreground" />
                            )}
                          </div>
                          <span className="text-sm">{product.name}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t p-2">
                      <Button 
                        type="button" 
                        size="sm" 
                        className="w-full"
                        onClick={handleConfirmProducts}
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Confirm Selection ({tempSelectedProducts.length})
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
                {selectedProducts.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedProducts.map((productId) => {
                      const product = products.find(p => p.id === productId);
                      return (
                        <Badge key={productId} variant="secondary" className="flex items-center gap-1">
                          {product?.name}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeProduct(productId)} 
                          />
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Select Client */}
             <div className="flex items-end gap-2">
  <div className="flex-1">
            <FloatingLabelSelect
            label="Select Client *"
             value={formData.clientId}
            onValueChange={handleClientSelect}
        >
          {clients.map((client) => (
            <FloatingSelectItem key={client.id} value={client.id}>
              {client.name}
            </FloatingSelectItem>
          ))}
        </FloatingLabelSelect>
  </div>

  <Button onClick={openCreateModal} className="gap-2 w-full sm:w-auto h-12">
  <Plus className="h-4 w-4" />
  <span className="sm:inline">Add Client</span>
  </Button>

</div>

              {/* Client Address (auto-filled) */}
              <FloatingLabelInput
                label="Client Address"
                value={formData.clientAddress}
                disabled
                className="bg-muted"
              />

              {/* Client Map Location */}
              <div className="space-y-2 col-span-1 md:col-span-2">
                <Label className="text-xs text-primary font-medium">Client Map Location</Label>
                <div className="w-full h-48 bg-muted rounded-lg border flex items-center justify-center">
                  {formData.clientLatitude && formData.clientLongitude ? (
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Map Location</p>
                      <p className="text-xs">Lat: {formData.clientLatitude.toFixed(4)}, Lng: {formData.clientLongitude.toFixed(4)}</p>
                      <p className="text-xs text-muted-foreground mt-2">(Google Maps integration placeholder)</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Select a client to view map location</p>
                  )}
                </div>
              </div>

              {/* Client Contact Person (auto-filled) */}
              <FloatingLabelInput
                label="Contact Person"
                value={formData.contact}
                disabled
                className="bg-muted"
              />

              {/* Client Contact Number (auto-filled) */}
              <FloatingLabelInput
                label="Contact Number"
                value={formData.phone}
                disabled
                className="bg-muted"
              />

              {/* Expected Revenue */}
              <FloatingLabelInput
                label="Expected Revenue (৳) *"
                type="number"
                value={formData.expectedValue.toString()}
                onChange={(e) => setFormData({ ...formData, expectedValue: Number(e.target.value) })}
                min={0}
                required
              />

              {/* Stage */}
              <FloatingLabelSelect
                label="Stage *"
                value={formData.stage}
                onValueChange={(value) => setFormData({ ...formData, stage: value as LeadStage })}
              >
                {pipelineStages.map((stage) => (
                  <FloatingSelectItem key={stage.id} value={stage.id}>
                    {stage.name}
                  </FloatingSelectItem>
                ))}
              </FloatingLabelSelect>
{/* Assign KAM (Supervisor only) */}
{canAssignKAM && (
  <FloatingLabelSelect
    label="Assign KAM"
    value={formData.assignedKamId || "unassigned"}
    onValueChange={(value) =>
      setFormData({
        ...formData,
        assignedKamId: value === "unassigned" ? "" : value,
      })
    }
  >
    <FloatingSelectItem value="unassigned">
      Unassigned
    </FloatingSelectItem>

    {kams.map((kam) => (
      <FloatingSelectItem key={kam.id} value={kam.id}>
        {kam.name}
      </FloatingSelectItem>
    ))}
  </FloatingLabelSelect>
)}


              {/* Division */}
              <FloatingLabelSelect
                label="Division"
                value={formData.division}
                onValueChange={(value) => setFormData({ ...formData, division: value, zone: "" })}
              >
                {divisions.map((div) => (
                  <FloatingSelectItem key={div} value={div}>
                    {div}
                  </FloatingSelectItem>
                ))}
              </FloatingLabelSelect>

              {/* Zone */}
              <FloatingLabelSelect
                label="Zone"
                value={formData.zone}
                onValueChange={(value) => setFormData({ ...formData, zone: value })}
                disabled={!formData.division}
              >
                {(divisionZones[formData.division] || []).map((zone) => (
                  <FloatingSelectItem key={zone} value={zone}>
                    {zone}
                  </FloatingSelectItem>
                ))}
              </FloatingLabelSelect>

              {/* Lead Deadline */}
              <div className="space-y-2">
                <Label className="text-xs text-primary font-medium">Lead Deadline *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal h-12",
                        !deadline && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {deadline ? format(deadline, "PPP") : <span>Pick a deadline</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={deadline}
                      onSelect={setDeadline}
                      initialFocus
                      className="pointer-events-auto"
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

              <DrawerFooter className="gap-2">
              <DrawerClose asChild>
                <Button variant="outline">Cancel</Button>
              </DrawerClose>
              <Button type="submit">Update Lead</Button>
            </DrawerFooter>

          </form>
        )}
<ClientCreationModal
    open={isClientModalOpen}
    onOpenChange={setIsClientModalOpen}
    onClientCreated={handleClientCreated}
  />

        </div>
      </DrawerContent>
</Drawer>
  );
}
