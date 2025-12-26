import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertPrescriptionSchema, type Prescription, type DietPlan } from "@shared/schema";
import { api } from "@shared/routes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, FileText, Utensils, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function DietPlanPage() {
  const { toast } = useToast();
  const { data: prescriptions, isLoading: loadingPrescriptions } = useQuery<Prescription[]>({
    queryKey: [api.prescriptions.list.path],
  });

  const { data: activeDiet, isLoading: loadingDiet } = useQuery<DietPlan | null>({
    queryKey: [api.dietPlans.getActive.path],
  });

  const form = useForm({
    resolver: zodResolver(insertPrescriptionSchema.omit({ userId: true })),
    defaultValues: {
      doctorName: "",
      diagnosis: "",
      notes: "",
    },
  });

  const prescriptionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", api.prescriptions.create.path, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.prescriptions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dietPlans.getActive.path] });
      toast({ title: "Success", description: "Prescription added and diet plan updated!" });
      form.reset();
    },
  });

  return (
    <div className="p-4 space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold text-pink-600">Prescription & Diet</h1>
        <p className="text-muted-foreground">AI generates a custom diet plan based on your doctor's orders.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="border-pink-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-pink-700">
                <Plus className="h-5 w-5" /> Add Prescription
              </CardTitle>
              <CardDescription>Enter details from your doctor's visit.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => prescriptionMutation.mutate(data))} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="doctorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Doctor's Name</FormLabel>
                        <FormControl><Input placeholder="Dr. Smith" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="diagnosis"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Diagnosis / Purpose</FormLabel>
                        <FormControl><Input placeholder="General Checkup, Anemia, etc." {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prescription Notes</FormLabel>
                        <FormControl><Textarea placeholder="Specific dietary requirements or medications mentioned..." {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-pink-500 hover:bg-pink-600"
                    disabled={prescriptionMutation.isPending}
                  >
                    {prescriptionMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : <FileText className="h-4 w-4 mr-2" />}
                    Save & Generate Diet
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="border-pink-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-pink-700">Prescription History</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                {loadingPrescriptions ? (
                  <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-pink-300" /></div>
                ) : prescriptions?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No prescriptions recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {prescriptions?.map((p) => (
                      <div key={p.id} className="p-3 rounded-lg border border-pink-50 bg-pink-50/30">
                        <div className="flex justify-between items-start">
                          <h4 className="font-semibold text-pink-900">{p.doctorName}</h4>
                          <span className="text-xs text-muted-foreground">
                            {new Date(p.prescribedDate).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-pink-700 mt-1">{p.diagnosis}</p>
                        {p.notes && <p className="text-xs text-muted-foreground mt-2 italic">{p.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-emerald-100 shadow-md bg-emerald-50/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-700">
                <Utensils className="h-5 w-5" /> Current Diet Plan
              </CardTitle>
              <CardDescription>Generated based on your latest prescription.</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDiet ? (
                <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-emerald-300" /></div>
              ) : activeDiet ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <Badge variant="outline" className="border-emerald-200 text-emerald-700 bg-emerald-50 mb-2">
                      Active Plan
                    </Badge>
                    <h3 className="text-xl font-bold text-emerald-800">{activeDiet.title}</h3>
                  </div>

                  <div className="space-y-4">
                    {activeDiet.meals.map((meal, idx) => (
                      <div key={idx} className="flex gap-4 items-start p-3 rounded-md bg-white border border-emerald-50 shadow-sm">
                        <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold shrink-0">
                          {idx + 1}
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{meal}</p>
                      </div>
                    ))}
                  </div>

                  {activeDiet.recommendations && (
                    <div className="mt-6 p-4 rounded-lg bg-emerald-50 border border-emerald-100">
                      <div className="flex items-center gap-2 mb-2 text-emerald-800 font-semibold">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-sm">Health Recommendations</span>
                      </div>
                      <p className="text-sm text-emerald-700 italic">{activeDiet.recommendations}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                    <Utensils className="h-8 w-8 text-emerald-200" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-emerald-800 font-medium">No active diet plan</p>
                    <p className="text-sm text-muted-foreground px-4">
                      Upload a doctor's prescription to generate a personalized healthy diet plan.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
