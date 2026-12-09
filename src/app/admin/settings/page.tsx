"use client";

import React, { useEffect, useState } from "react";
import {
  useGetPlatformSettingsQuery,
  useUpdatePlatformSettingsMutation,
  useGetCompanyInfoQuery,
  useUpdateCompanyInfoMutation,
  CompanyInfo,
} from "@/redux/features/settings/settingsApi";
import { DEFAULT_COMPANY_INFO } from "@/lib/companySeo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CompanyProfileTab from "@/components/ui/admin/settings/CompanyProfileTab";
import CompanySeoTab from "@/components/ui/admin/settings/CompanySeoTab";
import CapacitySettingsTab from "@/components/ui/admin/settings/CapacitySettingsTab";
import { Settings, Building2, Globe, CalendarCheck } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminSettingsPage() {
  const { data: settingsRes, isLoading: settingsLoading } = useGetPlatformSettingsQuery();
  const [updateSettings, { isLoading: isSavingSettings }] =
    useUpdatePlatformSettingsMutation();

  const { data: companyRes, isLoading: companyLoading } = useGetCompanyInfoQuery();
  const [updateCompany, { isLoading: isSavingCompany }] =
    useUpdateCompanyInfoMutation();

  const [companyForm, setCompanyForm] = useState<CompanyInfo>(DEFAULT_COMPANY_INFO);

  const [maxEventsPerDay, setMaxEventsPerDay] = useState<number>(1);
  const [allowSameDateRequests, setAllowSameDateRequests] = useState<boolean>(true);
  const [warnAdminOnSameDate, setWarnAdminOnSameDate] = useState<boolean>(true);
  const [serviceCities, setServiceCities] = useState<string[]>([]);
  const [newCity, setNewCity] = useState<string>("");

  useEffect(() => {
    if (settingsRes?.data) {
      setMaxEventsPerDay(settingsRes.data.maxEventsPerDay);
      setAllowSameDateRequests(settingsRes.data.allowSameDateRequests);
      setWarnAdminOnSameDate(settingsRes.data.warnAdminOnSameDate);
      if (Array.isArray(settingsRes.data.serviceCities)) {
        setServiceCities(settingsRes.data.serviceCities);
      }
    }
  }, [settingsRes]);

  useEffect(() => {
    if (companyRes?.data) {
      setCompanyForm({ ...DEFAULT_COMPANY_INFO, ...companyRes.data });
    }
  }, [companyRes]);

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCompany(companyForm).unwrap();
      toast.success("Company information & SEO settings saved to database!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save company & SEO info.");
    }
  };

  const handleAddCity = () => {
    const trimmed = newCity.trim();
    if (!trimmed) return;
    if (serviceCities.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      toast.error(`"${trimmed}" is already in the city list.`);
      return;
    }
    setServiceCities([...serviceCities, trimmed]);
    setNewCity("");
  };

  const handleSaveCapacity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        maxEventsPerDay: Number(maxEventsPerDay),
        allowSameDateRequests,
        warnAdminOnSameDate,
        serviceCities,
      }).unwrap();
      toast.success("Platform cities & capacity settings saved!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save settings");
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto space-y-6 motion-preset-slide-up-sm motion-preset-fade motion-duration-500">
      <div className="pb-5 border-b border-slate-200/80">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
          <Settings className="w-3.5 h-3.5" />
          <span>Company Profile, Dynamic SEO &amp; System Capacity</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
          Company Info, SEO &amp; Platform Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure official company details, Google search SEO metadata, social links, and city/date booking capacity.
        </p>
      </div>

      {settingsLoading || companyLoading ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 space-y-4 animate-pulse">
          <div className="w-1/3 h-6 rounded bg-slate-200" />
          <div className="w-full h-24 rounded-2xl bg-slate-100" />
          <div className="w-full h-24 rounded-2xl bg-slate-100" />
        </div>
      ) : (
        <Tabs defaultValue="company">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="company">
              <Building2 className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Company Info</span>
            </TabsTrigger>
            <TabsTrigger value="seo">
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>SEO &amp; Social Graph</span>
            </TabsTrigger>
            <TabsTrigger value="capacity">
              <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Cities &amp; Date Capacity</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="company" className="mt-4">
            <CompanyProfileTab
              form={companyForm}
              setForm={setCompanyForm}
              isSaving={isSavingCompany}
              onSubmit={handleSaveCompany}
            />
          </TabsContent>

          <TabsContent value="seo" className="mt-4">
            <CompanySeoTab
              form={companyForm}
              setForm={setCompanyForm}
              isSaving={isSavingCompany}
              onSubmit={handleSaveCompany}
            />
          </TabsContent>

          <TabsContent value="capacity" className="mt-4">
            <CapacitySettingsTab
              maxEventsPerDay={maxEventsPerDay}
              setMaxEventsPerDay={setMaxEventsPerDay}
              allowSameDateRequests={allowSameDateRequests}
              setAllowSameDateRequests={setAllowSameDateRequests}
              warnAdminOnSameDate={warnAdminOnSameDate}
              setWarnAdminOnSameDate={setWarnAdminOnSameDate}
              serviceCities={serviceCities}
              newCity={newCity}
              setNewCity={setNewCity}
              onAddCity={handleAddCity}
              onRemoveCity={(c) => setServiceCities(serviceCities.filter((x) => x !== c))}
              isSaving={isSavingSettings}
              onSave={handleSaveCapacity}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
