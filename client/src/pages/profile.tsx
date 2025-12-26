import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProfileSchema, type InsertProfile } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UserCircle, CalendarDays, Stethoscope, Hospital, Activity } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const updateMutation = useUpdateProfile();
  const { toast } = useToast();

  const form = useForm<Omit<InsertProfile, "userId">>({
    resolver: zodResolver(insertProfileSchema.omit({ userId: true })),
    values: profile || {
      fullName: "",
      age: undefined,
      location: "",
      doctorName: "",
      hospitalName: "",
      hospitalAddress: "",
      bloodType: "",
      currentWeek: 12,
    } as any
  });

  const onSubmit = (data: Omit<InsertProfile, "userId">) => {
    updateMutation.mutate(data as InsertProfile, {
      onSuccess: () => toast({ title: "Profile updated successfully!" })
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header Profile Card */}
      <div className="bg-primary/10 p-8 rounded-3xl flex items-center gap-6">
        <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center text-primary shadow-lg">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="Profile" className="h-full w-full rounded-full object-cover" />
          ) : (
            <UserCircle size={48} />
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold font-display">{form.getValues("fullName") || user?.firstName || "User"}'s Profile</h1>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid gap-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="h-5 w-5 text-primary" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <Input {...form.register("fullName")} placeholder="Jane Doe" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age</label>
                  <Input 
                    type="number" 
                    {...form.register("age", { valueAsNumber: true })} 
                    placeholder="e.g. 28"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Location (City/Region)</label>
                  <Input {...form.register("location")} placeholder="e.g. New York, NY" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pregnancy Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                Pregnancy Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Week</label>
                <Input 
                  type="number" 
                  {...form.register("currentWeek", { valueAsNumber: true })} 
                  placeholder="e.g. 24"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Due Date (Optional)</label>
                <Input 
                  type="date" 
                  {...form.register("dueDate", { 
                    valueAsDate: true,
                    setValueAs: (v) => v === "" ? undefined : new Date(v)
                  })} 
                />
              </div>
            </CardContent>
          </Card>

          {/* Medical Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-secondary-foreground" />
                Medical Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Doctor's Name</label>
                  <Input {...form.register("doctorName")} placeholder="Dr. Smith" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Blood Type</label>
                  <Input {...form.register("bloodType")} placeholder="e.g. O+" />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hospital Name</label>
                  <Input {...form.register("hospitalName")} placeholder="City General Hospital" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hospital Address</label>
                  <Input {...form.register("hospitalAddress")} placeholder="123 Main St" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex justify-end">
          <Button 
            type="submit" 
            size="lg" 
            className="rounded-full px-8 bg-primary hover:bg-primary/90"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
