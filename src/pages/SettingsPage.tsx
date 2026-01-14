import { useState } from "react";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { FloatingLabelWrapper } from "@/components/ui/floating-label-wrapper";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Shield, FileText, SquareUserIcon, Group, Braces, Split} from "lucide-react";
import { toast } from "@/hooks/use-toast";

import {
  systemUsers,
  businessEntities,
  divisions,
  initialAuditLogs,
  initialKAMs,
} from "@/data/mockData";
import type { SystemUser } from "@/data/mockData";

/* ---------------- helpers ---------------- */

const kamUsers = systemUsers.filter((u) => u.role === "kam");

/* ================= PAGE ================= */

export default function SettingsPage() {
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedBusinesses, setSelectedBusinesses] = useState<string[]>([]);
  const [selectedDivisions, setSelectedDivisions] = useState<string[]>([]);
  const [allKamEnabled, setAllKamEnabled] = useState(true);
  const [selectedKams, setSelectedKams] = useState<string[]>([]);

  const selectedUser: SystemUser | undefined = systemUsers.find(
    (u) => u.id === selectedUserId
  );

  // Lead Mapping state
const [selectedLeadBusinesses, setSelectedLeadBusinesses] = useState<string[]>([]);
const [leadBusinessDropdownOpen, setLeadBusinessDropdownOpen] = useState(false);

const [selectedLeadProducts, setSelectedLeadProducts] = useState<string[]>([]);
const [leadProductDropdownOpen, setLeadProductDropdownOpen] = useState(false);

// Division
const [selectedLeadDivision, setSelectedLeadDivision] = useState<string>("");
const [leadDivisionDropdownOpen, setLeadDivisionDropdownOpen] = useState(false);

// KAMs
const [selectedLeadKAMs, setSelectedLeadKAMs] = useState<string[]>([]);
const [leadKAMDropdownOpen, setLeadKAMDropdownOpen] = useState(false);

// Lead mappings
const [leadMappings, setLeadMappings] = useState<
  { businesses: string[]; products: string[]; division: string; kams: string[] }[]
>([]);

// Sample products (replace with your actual products)
const products = ["Product A", "Product B", "Product C", "Product D"];

// Save handler
const handleSaveLeadMapping = () => {
  if (!selectedLeadBusinesses.length || !selectedLeadProducts.length || !selectedLeadDivision || !selectedLeadKAMs.length) {
    toast({ title: "Error", description: "All fields are required" });
    return;
  }

  setLeadMappings(prev => [
    ...prev,
    {
      businesses: selectedLeadBusinesses,
      products: selectedLeadProducts,
      division: selectedLeadDivision,
      kams: selectedLeadKAMs,
    },
  ]);

  // Reset form
  setSelectedLeadBusinesses([]);
  setSelectedLeadProducts([]);
  setSelectedLeadDivision("");
  setSelectedLeadKAMs([]);

  toast({ title: "Mapping Saved", description: "Lead mapping has been saved successfully" });
};

// Edit lead mapping
const handleEditLeadMapping = (index: number) => {
  const mapping = leadMappings[index];
  setSelectedLeadBusinesses(mapping.businesses);
  setSelectedLeadProducts(mapping.products);
  setSelectedLeadDivision(mapping.division);
  setSelectedLeadKAMs(mapping.kams);

  // Remove old so save works like update
  setLeadMappings(prev => prev.filter((_, i) => i !== index));
};

// Delete lead mapping
const handleDeleteLeadMapping = (index: number) => {
  setLeadMappings(prev => prev.filter((_, i) => i !== index));
  toast({ title: "Deleted", description: "Lead mapping has been deleted" });
};


  /* ---------------- TEAMS ---------------- */
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamBusinesses, setTeamBusinesses] = useState<string[]>([]);
  const [teamKAMs, setTeamKAMs] = useState<string[]>([]);
  const [teamSupervisor, setTeamSupervisor] = useState<string>("");
  const [teams, setTeams] = useState<
    { name: string; businesses: string[]; kams: string[]; supervisor: string }[]
  >([]);

  // Teams dropdowns
  const [teamBusinessDropdownOpen, setTeamBusinessDropdownOpen] =
    useState(false);
  const [teamKamDropdownOpen, setTeamKamDropdownOpen] = useState(false);
  const [teamSupervisorDropdownOpen, setTeamSupervisorDropdownOpen] =
    useState(false);

  const handleSaveTeam = () => {
    if (!teamName || !teamSupervisor) {
      toast({ title: "Error", description: "Team name & supervisor required" });
      return;
    }

    setTeams((prev) => [
      ...prev,
      {
        name: teamName,
        businesses: teamBusinesses,
        kams: teamKAMs,
        supervisor: teamSupervisor,
      },
    ]);

    setTeamName("");
    setTeamBusinesses([]);
    setTeamKAMs([]);
    setTeamSupervisor("");
    setShowTeamForm(false);

    toast({ title: "Team Created", description: `Team "${teamName}" has been created` });
  };

  const handleCancelTeam = () => {
    setTeamName("");
    setTeamBusinesses([]);
    setTeamKAMs([]);
    setTeamSupervisor("");
    setShowTeamForm(false);
  };

// Edit team
const handleEditTeam = (index: number) => {
  const team = teams[index];
  setTeamName(team.name);
  setTeamBusinesses(team.businesses);
  setTeamKAMs(team.kams);
  setTeamSupervisor(team.supervisor);
  setShowTeamForm(true);

  // Remove the old one so saving acts like updating
  setTeams(prev => prev.filter((_, i) => i !== index));
};

// Delete team
const handleDeleteTeam = (index: number) => {
  setTeams(prev => prev.filter((_, i) => i !== index));
  toast({ title: "Deleted", description: "Team has been deleted" });
};

  /* ---------------- GROUPS ---------------- */

   const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupTeams, setGroupTeams] = useState<string[]>([]);
  const [groupKAMs, setGroupKAMs] = useState<string[]>([]);
  const [groupSupervisor, setGroupSupervisor] = useState<string>("");
  const [groups, setGroups] = useState<
    { name: string; teams: string[]; kams: string[]; supervisor: string }[]
  >([]);


   const [groupTeamsDropdownOpen, setGroupTeamsDropdownOpen] = useState(false);
  const [groupKamDropdownOpen, setGroupKamDropdownOpen] = useState(false);
  const [groupSupervisorDropdownOpen, setGroupSupervisorDropdownOpen] =
    useState(false);

const handleSaveGroup = () => {
    if (!groupName || !groupSupervisor) {
      toast({ title: "Error", description: "Group name & supervisor required" });
      return;
    }

    setGroups((prev) => [
      ...prev,
      {
        name: groupName,
        teams: groupTeams,
        kams: groupKAMs,
        supervisor: groupSupervisor,
      },
    ]);

    setGroupName("");
    setGroupTeams([]);
    setGroupKAMs([]);
    setGroupSupervisor("");
    setShowGroupForm(false);

    toast({ title: "Group Created", description: `Group "${groupName}" has been created` });
  };

  const handleCancelGroup = () => {
    setGroupName("");
    setGroupTeams([]);
    setGroupKAMs([]);
    setGroupSupervisor("");
    setShowGroupForm(false);
  };

  // Edit group
const handleEditGroup = (index: number) => {
  const group = groups[index];
  setGroupName(group.name);
  setGroupTeams(group.teams);
  setGroupKAMs(group.kams);
  setGroupSupervisor(group.supervisor);
  setShowGroupForm(true);

  // Remove old so save works like update
  setGroups(prev => prev.filter((_, i) => i !== index));
};

// Delete group
const handleDeleteGroup = (index: number) => {
  setGroups(prev => prev.filter((_, i) => i !== index));
  toast({ title: "Deleted", description: "Group has been deleted" });
};

// department creation state can be added here

/* ---------------- DEPARTMENT CREATION STATE ---------------- */
const departmentOptions = ["Help Desk", "Back Office", "Sales"];

const [showDeptForm, setShowDeptForm] = useState(false);
const [selectedDept, setSelectedDept] = useState("");
const [deptBusinesses, setDeptBusinesses] = useState<string[]>([]);
const [deptUsers, setDeptUsers] = useState<string[]>([]);
const [departments, setDepartments] = useState<
  { name: string; businesses: string[]; users: string[] }[]
>([]);

// Dropdown state
const [deptBusinessDropdownOpen, setDeptBusinessDropdownOpen] = useState(false);
const [deptUsersDropdownOpen, setDeptUsersDropdownOpen] = useState(false);

/* ---------------- DEPARTMENT HANDLERS ---------------- */
const handleSaveDept = () => {
  if (!selectedDept || !deptBusinesses.length || !deptUsers.length) {
    toast({ title: "Error", description: "All fields are required" });
    return;
  }

  setDepartments(prev => [
    ...prev,
    {
      name: selectedDept,
      businesses: deptBusinesses,
      users: deptUsers,
    },
  ]);

  // Reset form
  setSelectedDept("");
  setDeptBusinesses([]);
  setDeptUsers([]);
  setShowDeptForm(false);

  toast({ title: "Department Created", description: `Department "${selectedDept}" created successfully` });
};

const handleCancelDept = () => {
  setSelectedDept("");
  setDeptBusinesses([]);
  setDeptUsers([]);
  setShowDeptForm(false);
};

// Edit department
const handleEditDept = (index: number) => {
  const dept = departments[index];
  setSelectedDept(dept.name);
  setDeptBusinesses(dept.businesses);
  setDeptUsers(dept.users);
  setShowDeptForm(true);

  // Remove old so save acts like update
  setDepartments(prev => prev.filter((_, i) => i !== index));
};

// Delete department
const handleDeleteDept = (index: number) => {
  setDepartments(prev => prev.filter((_, i) => i !== index));
  toast({ title: "Deleted", description: "Department has been deleted" });
};



  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users" className="gap-2">
            <SquareUserIcon className="h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <Shield className="h-4 w-4" />
            Roles & Permissions
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2">
            <FileText className="h-4 w-4" />
            Audit Logs
          </TabsTrigger>
          <TabsTrigger value="teams" className="gap-2">
  <Users className="h-4 w-4" /> {/* You can replace the icon */}
  Teams
</TabsTrigger>
<TabsTrigger value="groups" className="gap-2">
  <Group className="h-4 w-4" /> {/* You can replace the icon */}
  Groups
</TabsTrigger>
<TabsTrigger value="leadMapping" className="gap-2">
  <Braces className="h-4 w-4" /> {/* You can replace the icon */}
  Lead Mapping
</TabsTrigger>
<TabsTrigger value="deptCreation" className="gap-2">
  <Split className="h-4 w-4" /> {/* You can replace the icon */}
  Department Mapping
</TabsTrigger>

        </TabsList>

        {/* ===================================================== */}
        {/* ===================== USERS ========================= */}
        {/* ===================================================== */}

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>System Users</CardTitle>
              <CardDescription>
                View all registered users and their roles
              </CardDescription>
            </CardHeader>

            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {systemUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between border rounded-md p-3"
                    >
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{user.role}</Badge>
                        <Badge variant="outline">{user.division}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===================================================== */}
        {/* ============== ROLES & PERMISSIONS ================== */}
        {/* ===================================================== */}

        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Roles & Permissions</CardTitle>
              <CardDescription>
                Control business access, divisions, and KAM assignments
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 max-w-3xl">
              {/* User selector */}
              <div className="space-y-2">
                <Label>User</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {systemUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedUser && (
                <>
                  {/* Business entities */}
                  <div className="space-y-2">
                    <Label>Business Entities</Label>
                    <Select
                      onValueChange={(value) =>
                        setSelectedBusinesses((prev) =>
                          prev.includes(value)
                            ? prev.filter((v) => v !== value)
                            : [...prev, value]
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select businesses" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessEntities.map((b) => (
                          <SelectItem key={b} value={b}>
                            {b}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="flex flex-wrap gap-2">
                      {selectedBusinesses.map((b) => (
                        <Badge key={b}>{b}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Divisions */}
                  <div className="space-y-2">
                    <Label>Divisions</Label>
                    <Select
                      onValueChange={(value) =>
                        setSelectedDivisions((prev) =>
                          prev.includes(value)
                            ? prev.filter((v) => v !== value)
                            : [...prev, value]
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select divisions" />
                      </SelectTrigger>
                      <SelectContent>
                        {divisions.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="flex flex-wrap gap-2">
                      {selectedDivisions.map((d) => (
                        <Badge variant="secondary" key={d}>
                          {d}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* All KAM toggle */}
                  <div className="flex items-center justify-between">
                    <Label>Allow All KAMs</Label>
                    <Switch
                      checked={allKamEnabled}
                      onCheckedChange={setAllKamEnabled}
                    />
                  </div>

                  {/* KAM selector */}
                  <div className="space-y-2">
                    <Label>Assign KAMs</Label>
                    <Select
                      disabled={allKamEnabled}
                      onValueChange={(value) =>
                        setSelectedKams((prev) =>
                          prev.includes(value)
                            ? prev.filter((v) => v !== value)
                            : [...prev, value]
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select KAMs" />
                      </SelectTrigger>
                      <SelectContent>
                        {kamUsers.map((kam) => (
                          <SelectItem key={kam.id} value={kam.id}>
                            {kam.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {!allKamEnabled && (
                      <div className="flex flex-wrap gap-2">
                        {selectedKams.map((id) => {
                          const kam = kamUsers.find((k) => k.id === id);
                          return kam ? (
                            <Badge key={id}>{kam.name}</Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>

                  {/* Save */}
                  <Button
                    onClick={() =>
                      toast({
                        title: "Permissions Saved",
                        description: `Permissions updated for ${selectedUser.name}`,
                      })
                    }
                  >
                    Save Permissions
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===================================================== */}
        {/* ================== AUDIT LOGS ======================= */}
        {/* ===================================================== */}

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Audit Logs</CardTitle>
              <CardDescription>
                System activity and security events
              </CardDescription>
            </CardHeader>

            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {initialAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border rounded-md p-3 space-y-1"
                    >
                      <div className="flex justify-between">
                        <p className="font-medium">{log.userName}</p>
                        <Badge variant="outline">{log.actionType}</Badge>
                      </div>
                      <p className="text-sm">{log.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.moduleName} • {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
     {/* ======================Teams=============================== */} 

<TabsContent value="teams">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex flex-col gap-2">
                <CardTitle>Team Management</CardTitle>
                <CardDescription>
                  Create and manage teams with business entities, KAMs, and supervisors
                </CardDescription>
              </div>

              <button
                className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                  showTeamForm ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
                }`}
                onClick={() => setShowTeamForm((prev) => !prev)}
              >
                {showTeamForm ? "Close Form" : "Create New Team"}
              </button>
            </CardHeader>

            <CardContent className="space-y-6 w-full">
              {showTeamForm && (
                <div className="space-y-4 border rounded-md p-4 bg-muted/50">
                  {/* Team Name */}
                  <FloatingLabelInput
                    id="team-name"
                    label="Team Name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full"
                  />

                  {/* Business Entities Multi-select */}
                  <FloatingLabelWrapper
                    label="Business Entities"
                    isActive={teamBusinessDropdownOpen || teamBusinesses.length > 0}
                  >
                    <div
                      className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
                      onClick={() => setTeamBusinessDropdownOpen(true)}
                    >
                      {teamBusinesses.map((b) => (
                        <span
                          key={b}
                          className="inline-flex items-center bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs"
                        >
                          {b}
                          <span
                            className="ml-1 cursor-pointer hover:text-red-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTeamBusinesses(prev => prev.filter(v => v !== b));
                            }}
                          >
                            ×
                          </span>
                        </span>
                      ))}
                    </div>

                    {teamBusinessDropdownOpen && (
                      <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                        <div className="max-h-48 overflow-auto">
                          {businessEntities.map((b) => (
                            <div
                              key={b}
                              className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                                teamBusinesses.includes(b) ? "bg-blue-50 font-medium" : ""
                              }`}
                              onClick={() => {
                                setTeamBusinesses(prev =>
                                  prev.includes(b) ? prev : [...prev, b]
                                );
                              }}
                            >
                              {b}
                            </div>
                          ))}
                        </div>
                        <div className="px-3 py-2 border-t bg-white flex justify-end">
                          <button
                            type="button"
                            className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                            onClick={() => setTeamBusinessDropdownOpen(false)}
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </FloatingLabelWrapper>

                  {/* KAM Multi-select */}
                  <FloatingLabelWrapper
                    label="Assign KAMs"
                    isActive={teamKamDropdownOpen || teamKAMs.length > 0}
                  >
                    <div
                      className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
                      onClick={() => setTeamKamDropdownOpen(true)}
                    >
                      {teamKAMs.map((id) => {
                        const kam = kamUsers.find(k => k.id === id);
                        if (!kam) return null;
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs"
                          >
                            {kam.name}
                            <span
                              className="ml-1 cursor-pointer hover:text-red-500"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTeamKAMs(prev => prev.filter(v => v !== id));
                              }}
                            >
                              ×
                            </span>
                          </span>
                        );
                      })}
                    </div>

                    {teamKamDropdownOpen && (
                      <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                        <div className="max-h-48 overflow-auto">
                          {kamUsers.map((kam) => (
                            <div
                              key={kam.id}
                              className={`px-3 py-2 cursor-pointer hover:bg-green-100 ${
                                teamKAMs.includes(kam.id) ? "bg-green-50 font-medium" : ""
                              }`}
                              onClick={() => {
                                setTeamKAMs(prev =>
                                  prev.includes(kam.id) ? prev : [...prev, kam.id]
                                );
                              }}
                            >
                              {kam.name}
                            </div>
                          ))}
                        </div>
                        <div className="px-3 py-2 border-t bg-white flex justify-end">
                          <button
                            type="button"
                            className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                            onClick={() => setTeamKamDropdownOpen(false)}
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </FloatingLabelWrapper>

                  {/* Supervisor Single-select */}
                  <FloatingLabelWrapper
                    label="Supervisor"
                    isActive={teamSupervisor !== ""}
                  >
                    <div
                      className="border rounded-md px-2 py-2 min-h-[38px] cursor-pointer"
                      onClick={() => setTeamSupervisorDropdownOpen(true)}
                    >
                      {teamSupervisor ? (
                        systemUsers.find(u => u.id === teamSupervisor)?.name
                      ) : (
                        <span className="text-gray-400 text-sm">Select supervisor</span>
                      )}
                    </div>

                    {teamSupervisorDropdownOpen && (
                      <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                        <div className="max-h-48 overflow-auto">
                          {systemUsers.map((user) => (
                            <div
                              key={user.id}
                              className="px-3 py-2 cursor-pointer hover:bg-blue-100"
                              onClick={() => {
                                setTeamSupervisor(user.id);
                                setTeamSupervisorDropdownOpen(false);
                              }}
                            >
                              {user.name} ({user.role})
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </FloatingLabelWrapper>

                  {/* Save & Cancel */}
                  <div className="flex gap-2">
                    <Button onClick={handleSaveTeam}>Save Team</Button>
                    <Button variant="outline" onClick={handleCancelTeam}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Teams Table */}
              <div className="overflow-x-auto">
                <table className="table-auto w-full border-collapse border border-gray-300">
                  <thead className="bg-muted">
                    <tr>
                      <th className="border p-2">Team Name</th>
                      <th className="border p-2">Business Entities</th>
                      <th className="border p-2">KAMs</th>
                      <th className="border p-2">Supervisor</th>
                      <th className="border p-2">Actions</th>
                    </tr>
                  </thead>
               <tbody>
                {teams.map((team, idx) => (
                  <tr key={idx} className="hover:bg-muted/20">
                    <td className="border p-2">{team.name}</td>
                    <td className="border p-2">{team.businesses.join(", ")}</td>
                    <td className="border p-2">
                      {team.kams.map((id) => kamUsers.find((k) => k.id === id)?.name).join(", ")}
                    </td>
                    <td className="border p-2">
                      {systemUsers.find((u) => u.id === team.supervisor)?.name}
                    </td>
                    <td className="border p-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditTeam(idx)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteTeam(idx)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>

                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>






        {/* -----Groups---- */}

        <TabsContent value="groups">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex flex-col gap-2">
                <CardTitle>Group Management</CardTitle>
                <CardDescription>Create and manage groups</CardDescription>
              </div>

              <button
                className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                  showGroupForm ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
                }`}
                onClick={() => setShowGroupForm((prev) => !prev)}
              >
                {showGroupForm ? "Close Form" : "Create New Group"}
              </button>
            </CardHeader>

            <CardContent className="space-y-6 w-full">
              {showGroupForm && (
                <div className="space-y-4 border rounded-md p-4 bg-muted/50">
                  {/* Group Name */}
                  <FloatingLabelInput
                    id="group-name"
                    label="Group Name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full"
                  />

                  {/* Teams Multi-select */}
                  <FloatingLabelWrapper
                    label="Teams"
                    isActive={groupTeamsDropdownOpen || groupTeams.length > 0}
                  >
                    <div
                      className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
                      onClick={() => setGroupTeamsDropdownOpen(true)}
                    >
                      {groupTeams.map((teamName) => (
                        <span
                          key={teamName}
                          className="inline-flex items-center bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs"
                        >
                          {teamName}
                          <span
                            className="ml-1 cursor-pointer hover:text-red-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              setGroupTeams(prev => prev.filter(v => v !== teamName));
                            }}
                          >
                            ×
                          </span>
                        </span>
                      ))}
                    </div>

                    {groupTeamsDropdownOpen && (
                      <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                        <div className="max-h-48 overflow-auto">
                          {teams.map((team) => (
                            <div
                              key={team.name}
                              className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                                groupTeams.includes(team.name) ? "bg-blue-50 font-medium" : ""
                              }`}
                              onClick={() => {
                                setGroupTeams(prev =>
                                  prev.includes(team.name) ? prev : [...prev, team.name]
                                );
                              }}
                            >
                              {team.name}
                            </div>
                          ))}
                        </div>
                        <div className="px-3 py-2 border-t bg-white flex justify-end">
                          <button
                            type="button"
                            className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                            onClick={() => setGroupTeamsDropdownOpen(false)}
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </FloatingLabelWrapper>

                  {/* Supervisor Single-select */}
                  <FloatingLabelWrapper
                    label="Supervisor"
                    isActive={groupSupervisor !== ""}
                  >
                    <div
                      className="border rounded-md px-2 py-2 min-h-[38px] cursor-pointer"
                      onClick={() => setGroupSupervisorDropdownOpen(true)}
                    >
                      {groupSupervisor ? (
                        systemUsers.find(u => u.id === groupSupervisor)?.name
                      ) : (
                        <span className="text-gray-400 text-sm">Select supervisor</span>
                      )}
                    </div>

                    {groupSupervisorDropdownOpen && (
                      <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                        <div className="max-h-48 overflow-auto">
                          {systemUsers.map((user) => (
                            <div
                              key={user.id}
                              className="px-3 py-2 cursor-pointer hover:bg-blue-100"
                              onClick={() => {
                                setGroupSupervisor(user.id);
                                setGroupSupervisorDropdownOpen(false);
                              }}
                            >
                              {user.name} ({user.role})
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </FloatingLabelWrapper>

                  {/* Save & Cancel */}
                  <div className="flex gap-2">
                    <Button onClick={handleSaveGroup}>Save Group</Button>
                    <Button variant="outline" onClick={handleCancelGroup}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Groups Table */}
              <div className="overflow-x-auto">
                <table className="table-auto w-full border-collapse border border-gray-300">
                  <thead className="bg-muted">
                    <tr>
                      <th className="border p-2">Group Name</th>
                      <th className="border p-2">Teams</th>
                      <th className="border p-2">Supervisor</th>
                      <th className="border p-2">Actions</th>
                    </tr>
                  </thead>
                <tbody>
                    {groups.map((group, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        <td className="border p-2">{group.name}</td>
                        <td className="border p-2">{group.teams.join(", ")}</td>
                        <td className="border p-2">
                          {systemUsers.find((u) => u.id === group.supervisor)?.name}
                        </td>
                        <td className="border p-2 flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditGroup(idx)}>Edit</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteGroup(idx)}>Delete</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lead Mapping Tab */}
<TabsContent value="leadMapping">
  <Card>
    <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div className="flex flex-col gap-2">
        <CardTitle>Lead Mapping</CardTitle>
        <CardDescription>
          Configure lead assignments based on business entity, product, division, and KAMs
        </CardDescription>
      </div>
    </CardHeader>

    <CardContent className="space-y-6 w-full">
      {/* ---------------- Form ---------------- */}
      <div className="space-y-4 border rounded-md p-4 bg-muted/50">

        {/* Business Entities Multi-select */}
        <FloatingLabelWrapper
          label="Business Entities"
          isActive={leadBusinessDropdownOpen || selectedLeadBusinesses.length > 0}
        >
          <div
            className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
            onClick={() => setLeadBusinessDropdownOpen(true)}
          >
            {selectedLeadBusinesses.map((b) => (
              <span
                key={b}
                className="inline-flex items-center bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs"
              >
                {b}
                <span
                  className="ml-1 cursor-pointer hover:text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLeadBusinesses(prev => prev.filter(v => v !== b));
                  }}
                >
                  ×
                </span>
              </span>
            ))}
          </div>

          {leadBusinessDropdownOpen && (
            <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
              <div className="max-h-48 overflow-auto">
                {businessEntities.map((b) => (
                  <div
                    key={b}
                    className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                      selectedLeadBusinesses.includes(b) ? "bg-blue-50 font-medium" : ""
                    }`}
                    onClick={() =>
                      setSelectedLeadBusinesses(prev =>
                        prev.includes(b) ? prev : [...prev, b]
                      )
                    }
                  >
                    {b}
                  </div>
                ))}
              </div>
              <div className="px-3 py-2 border-t bg-white flex justify-end">
                <button
                  type="button"
                  className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                  onClick={() => setLeadBusinessDropdownOpen(false)}
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </FloatingLabelWrapper>

        {/* Products Multi-select */}
        <FloatingLabelWrapper
          label="Products"
          isActive={leadProductDropdownOpen || selectedLeadProducts.length > 0}
        >
          <div
            className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
            onClick={() => setLeadProductDropdownOpen(true)}
          >
            {selectedLeadProducts.map((p) => (
              <span
                key={p}
                className="inline-flex items-center bg-purple-100 text-purple-800 rounded-full px-2 py-1 text-xs"
              >
                {p}
                <span
                  className="ml-1 cursor-pointer hover:text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLeadProducts(prev => prev.filter(v => v !== p));
                  }}
                >
                  ×
                </span>
              </span>
            ))}
          </div>

          {leadProductDropdownOpen && (
            <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
              <div className="max-h-48 overflow-auto">
                {products.map((p) => (
                  <div
                    key={p}
                    className={`px-3 py-2 cursor-pointer hover:bg-purple-100 ${
                      selectedLeadProducts.includes(p) ? "bg-purple-50 font-medium" : ""
                    }`}
                    onClick={() =>
                      setSelectedLeadProducts(prev =>
                        prev.includes(p) ? prev : [...prev, p]
                      )
                    }
                  >
                    {p}
                  </div>
                ))}
              </div>
              <div className="px-3 py-2 border-t bg-white flex justify-end">
                <button
                  type="button"
                  className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                  onClick={() => setLeadProductDropdownOpen(false)}
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </FloatingLabelWrapper>

        {/* Division Single-select */}
        <FloatingLabelWrapper
          label="Division"
          isActive={selectedLeadDivision !== ""}
        >
          <div
            className="border rounded-md px-2 py-2 min-h-[38px] cursor-pointer"
            onClick={() => setLeadDivisionDropdownOpen(true)}
          >
            {selectedLeadDivision || <span className="text-gray-400 text-sm">Select division</span>}
          </div>

          {leadDivisionDropdownOpen && (
            <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
              <div className="max-h-48 overflow-auto">
                {divisions.map((d) => (
                  <div
                    key={d}
                    className="px-3 py-2 cursor-pointer hover:bg-blue-100"
                    onClick={() => {
                      setSelectedLeadDivision(d);
                      setLeadDivisionDropdownOpen(false);
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          )}
        </FloatingLabelWrapper>

        {/* KAM Multi-select */}
        <FloatingLabelWrapper
          label="Assign KAMs"
          isActive={leadKAMDropdownOpen || selectedLeadKAMs.length > 0}
        >
          <div
            className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
            onClick={() => setLeadKAMDropdownOpen(true)}
          >
            {selectedLeadKAMs.map((id) => {
              const kam = kamUsers.find((k) => k.id === id);
              if (!kam) return null;
              return (
                <span
                  key={id}
                  className="inline-flex items-center bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs"
                >
                  {kam.name}
                  <span
                    className="ml-1 cursor-pointer hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLeadKAMs(prev => prev.filter(v => v !== id));
                    }}
                  >
                    ×
                  </span>
                </span>
              );
            })}
          </div>

          {leadKAMDropdownOpen && (
            <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
              <div className="max-h-48 overflow-auto">
                {kamUsers.map((kam) => (
                  <div
                    key={kam.id}
                    className={`px-3 py-2 cursor-pointer hover:bg-green-100 ${
                      selectedLeadKAMs.includes(kam.id) ? "bg-green-50 font-medium" : ""
                    }`}
                    onClick={() =>
                      setSelectedLeadKAMs(prev =>
                        prev.includes(kam.id) ? prev : [...prev, kam.id]
                      )
                    }
                  >
                    {kam.name}
                  </div>
                ))}
              </div>
              <div className="px-3 py-2 border-t bg-white flex justify-end">
                <button
                  type="button"
                  className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                  onClick={() => setLeadKAMDropdownOpen(false)}
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </FloatingLabelWrapper>

        {/* Save */}
        <div className="flex gap-2">
          <Button onClick={handleSaveLeadMapping}>Save Mapping</Button>
        </div>
      </div>

      {/* ---------------- Lead Mapping Table ---------------- */}
      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead className="bg-muted">
            <tr>
              <th className="border p-2">Business Entities</th>
              <th className="border p-2">Products</th>
              <th className="border p-2">Division</th>
              <th className="border p-2">KAMs</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
                  {leadMappings.map((mapping, idx) => (
                    <tr key={idx} className="hover:bg-muted/20">
                      <td className="border p-2">{mapping.businesses.join(", ")}</td>
                      <td className="border p-2">{mapping.products.join(", ")}</td>
                      <td className="border p-2">{mapping.division}</td>
                      <td className="border p-2">
                        {mapping.kams.map((id) => kamUsers.find((k) => k.id === id)?.name).join(", ")}
                      </td>
                      <td className="border p-2 flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditLeadMapping(idx)}>Edit</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteLeadMapping(idx)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>

        </table>
      </div>
    </CardContent>
  </Card>
</TabsContent>


      {/*   Department Creation */}

      <TabsContent value="deptCreation">
  <Card>
    <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div className="flex flex-col gap-2">
        <CardTitle>Department Mapping</CardTitle>
        <CardDescription>
          Create and manage departments with assigned users and business entities
        </CardDescription>
      </div>

      <button
        className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
          showDeptForm ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
        }`}
        onClick={() => setShowDeptForm(prev => !prev)}
      >
        {showDeptForm ? "Close Form" : "Map New Department"}
      </button>
    </CardHeader>

    <CardContent className="space-y-6 w-full">
      {showDeptForm && (
        <div className="space-y-4 border rounded-md p-4 bg-muted/50">
          {/* Department Dropdown */}
          <FloatingLabelWrapper label="Department" isActive={selectedDept !== ""}>
            <div
              className="border rounded-md px-2 py-2 min-h-[38px] cursor-pointer"
              onClick={() => {}}
            >
              <select
                className="w-full bg-transparent outline-none"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
              >
                <option value="" disabled>Select Department</option>
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </FloatingLabelWrapper>

          {/* Business Entities Multi-select */}
          <FloatingLabelWrapper
            label="Business Entities"
            isActive={deptBusinessDropdownOpen || deptBusinesses.length > 0}
          >
            <div
              className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
              onClick={() => setDeptBusinessDropdownOpen(true)}
            >
              {deptBusinesses.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs"
                >
                  {b}
                  <span
                    className="ml-1 cursor-pointer hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeptBusinesses(prev => prev.filter(v => v !== b));
                    }}
                  >
                    ×
                  </span>
                </span>
              ))}
            </div>

            {deptBusinessDropdownOpen && (
              <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                <div className="max-h-48 overflow-auto">
                  {businessEntities.map((b) => (
                    <div
                      key={b}
                      className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                        deptBusinesses.includes(b) ? "bg-blue-50 font-medium" : ""
                      }`}
                      onClick={() =>
                        setDeptBusinesses(prev =>
                          prev.includes(b) ? prev : [...prev, b]
                        )
                      }
                    >
                      {b}
                    </div>
                  ))}
                </div>
                <div className="px-3 py-2 border-t bg-white flex justify-end">
                  <button
                    type="button"
                    className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                    onClick={() => setDeptBusinessDropdownOpen(false)}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </FloatingLabelWrapper>

          {/* Users Multi-select */}
          <FloatingLabelWrapper
            label="Assign Users"
            isActive={deptUsersDropdownOpen || deptUsers.length > 0}
          >
            <div
              className="flex flex-wrap gap-1 border rounded-md px-2 py-1 min-h-[38px] cursor-pointer"
              onClick={() => setDeptUsersDropdownOpen(true)}
            >
              {deptUsers.map((id) => {
                const user = systemUsers.find(u => u.id === id);
                if (!user) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs"
                  >
                    {user.name}
                    <span
                      className="ml-1 cursor-pointer hover:text-red-500"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeptUsers(prev => prev.filter(v => v !== id));
                      }}
                    >
                      ×
                    </span>
                  </span>
                );
              })}
            </div>

            {deptUsersDropdownOpen && (
              <div className="absolute z-50 mt-1 w-full border rounded-md bg-white shadow-md">
                <div className="max-h-48 overflow-auto">
                  {systemUsers.map((user) => (
                    <div
                      key={user.id}
                      className={`px-3 py-2 cursor-pointer hover:bg-green-100 ${
                        deptUsers.includes(user.id) ? "bg-green-50 font-medium" : ""
                      }`}
                      onClick={() => setDeptUsers(prev =>
                        prev.includes(user.id) ? prev : [...prev, user.id]
                      )}
                    >
                      {user.name} ({user.role})
                    </div>
                  ))}
                </div>
                <div className="px-3 py-2 border-t bg-white flex justify-end">
                  <button
                    type="button"
                    className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                    onClick={() => setDeptUsersDropdownOpen(false)}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </FloatingLabelWrapper>

          {/* Save & Cancel */}
          <div className="flex gap-2">
            <Button onClick={handleSaveDept}>Save Department</Button>
            <Button variant="outline" onClick={handleCancelDept}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Departments Table */}
      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead className="bg-muted">
            <tr>
              <th className="border p-2">Department</th>
              <th className="border p-2">Business Entities</th>
              <th className="border p-2">Users</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((dept, idx) => (
              <tr key={idx} className="hover:bg-muted/20">
                <td className="border p-2">{dept.name}</td>
                <td className="border p-2">{dept.businesses.join(", ")}</td>
                <td className="border p-2">
                  {dept.users.map((id) => systemUsers.find(u => u.id === id)?.name).join(", ")}
                </td>
                <td className="border p-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEditDept(idx)}>Edit</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteDept(idx)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</TabsContent>


      </Tabs>
    </div>
  );
}
