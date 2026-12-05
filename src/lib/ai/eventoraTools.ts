import { tool } from "ai";
import { z } from "zod";
import {
  getSanitizedDateAvailability,
  getSanitizedEventPackages,
  getSanitizedEventTypes,
  getSanitizedFoodItems,
  getSanitizedPlatformSettings,
  getSanitizedServices,
  SanitizedService,
} from "./backendClient";

const EVENT_TYPE_SLUGS = [
  "wedding",
  "birthday",
  "get-together",
  "corporate-event",
  "engagement",
  "anniversary",
] as const;

const SERVICE_CATEGORY_SLUGS = [
  "photography-video",
  "food-catering",
  "sound-lighting",
  "photo-storage",
  "decoration-stage",
  "venue-booking",
  "beauty-makeup",
  "entertainment",
] as const;

const PRICING_MODELS = ["FIXED", "PER_PERSON", "PER_DAY", "PER_HOUR"] as const;

function estimateServiceCost(
  service: SanitizedService,
  tierIndex: number,
  guestCount: number,
  hours = 4,
  days = 1
): { tierName: string; unitPrice: number; pricingModel: string; totalCost: number; features: string[] } {
  const tier = service.tiers[tierIndex] || service.tiers[0] || null;
  const unitPrice = tier ? tier.price : service.basePrice;
  const pricingModel = tier ? tier.pricingModel : service.pricingModel;
  const tierName = tier ? tier.name : "Standard Base";
  const features = tier ? tier.features : [];

  let totalCost = unitPrice;
  if (pricingModel === "PER_PERSON") totalCost = unitPrice * guestCount;
  else if (pricingModel === "PER_HOUR") totalCost = unitPrice * hours;
  else if (pricingModel === "PER_DAY") totalCost = unitPrice * days;

  return {
    tierName,
    unitPrice,
    pricingModel,
    totalCost: Math.round(totalCost),
    features,
  };
}

/**
 * Domain-specific Eventora tools invoked by Google Gemini via Vercel AI SDK.
 * All outputs are strictly sanitized public data from the live backend database.
 */
export const eventoraTools = {
  getEventCategoriesAndPlatformInfo: tool({
    description:
      "Get all active Eventora event categories (Wedding, Birthday, Get Together, Corporate Event, Engagement, Anniversary), guest limits, service cities, booking capacity, and platform features like AI Photo Face Finder and Custom Package Builder.",
    inputSchema: z.object({
      eventTypeSlug: z
        .enum(EVENT_TYPE_SLUGS)
        .optional()
        .describe("Optional specific event category slug to inspect."),
    }),
    execute: async ({ eventTypeSlug }) => {
      try {
        const [eventTypes, settings] = await Promise.all([
          getSanitizedEventTypes(),
          getSanitizedPlatformSettings(),
        ]);

        const filtered = eventTypeSlug
          ? eventTypes.filter((et) => et.slug === eventTypeSlug)
          : eventTypes;

        return {
          brand: "Eventora (Bangladesh's All-in-One Event Management & AI Photo Share Platform)",
          categories: filtered.length > 0 ? filtered : eventTypes,
          fallbackUsed: Boolean(eventTypeSlug && filtered.length === 0),
          platformSettings: settings,
          keyLinks: {
            allEvents: "/events",
            allPackages: "/packages",
            allServices: "/services",
            customBuilder: "/dashboard",
            aiPhotoFinder: "/guest",
          },
        };
      } catch (err) {
        return {
          error: "Could not load live event categories right now.",
          details: err instanceof Error ? err.message : "Backend unavailable",
          fallbackLinks: { events: "/events", packages: "/packages", services: "/services" },
        };
      }
    },
  }),

  searchServicesAndPriceTiers: tool({
    description:
      "Search live Eventora services and their 3 price tiers (Starter, Premium, Royal) across all categories: Photography & Video, Food & Catering, Lighting & Sound, AI Photo Storage & Cloud, Decoration & Stage, Venues & Hospitality, Beauty & Mehendi, Entertainment & Cakes.",
    inputSchema: z.object({
      categorySlug: z
        .enum(SERVICE_CATEGORY_SLUGS)
        .optional()
        .describe("Filter by service category slug."),
      pricingModel: z
        .enum(PRICING_MODELS)
        .optional()
        .describe("Filter by price basis (FIXED, PER_PERSON, PER_DAY, PER_HOUR)."),
      maxPrice: z
        .number()
        .positive()
        .optional()
        .describe("Maximum base/starter price in BDT (৳)."),
      query: z
        .string()
        .max(100)
        .optional()
        .describe("Keyword search (e.g. 'light', 'photo', 'storage', 'cake', 'dj', 'stage', 'car', 'kacchi')."),
    }),
    execute: async ({ categorySlug, pricingModel, maxPrice, query }) => {
      try {
        const allServices = await getSanitizedServices();
        const q = (query || "").trim().toLowerCase();

        let matches = allServices.filter((s) => {
          const matchCat = !categorySlug || s.categorySlug === categorySlug;
          const matchModel = !pricingModel || s.pricingModel === pricingModel;
          const minPrice = s.tiers.length > 0 ? s.tiers[0].price : s.basePrice;
          const matchPrice = !maxPrice || minPrice <= maxPrice;
          const matchQ =
            !q ||
            s.name.toLowerCase().includes(q) ||
            s.categoryName.toLowerCase().includes(q) ||
            (s.description || "").toLowerCase().includes(q) ||
            s.tiers.some((t) => t.name.toLowerCase().includes(q));
          return matchCat && matchModel && matchPrice && matchQ;
        });

        let fallbackUsed = false;
        if (matches.length === 0) {
          fallbackUsed = true;
          matches = allServices
            .slice()
            .sort((a, b) => a.basePrice - b.basePrice)
            .slice(0, 6);
        }

        return {
          totalMatched: matches.length,
          fallbackUsed,
          services: matches.slice(0, 12).map((s) => ({
            name: s.name,
            category: s.categoryName,
            pricingModel: s.pricingModel,
            startingPriceBDT: s.tiers.length > 0 ? s.tiers[0].price : s.basePrice,
            unitLabel: s.unitLabel,
            aiPhotoShareMode: s.aiPhotoShareMode,
            tiers: s.tiers.map((t) => ({
              name: t.name,
              priceBDT: t.price,
              pricingModel: t.pricingModel,
              features: t.features.slice(0, 4),
            })),
            url: s.url,
          })),
        };
      } catch (err) {
        return {
          error: "Unable to fetch live services catalog.",
          details: err instanceof Error ? err.message : "Backend unavailable",
          fallbackUrl: "/services",
        };
      }
    },
  }),

  searchEventPackages: tool({
    description:
      "Search ready-made all-inclusive Event Celebration Packages (e.g. 6 Wedding packages: Nikah, Gaye Holud, Royal Wedding Gala, Walima, Mughal Palace, 3-Day Combo; plus Birthday, Get Together, Corporate, Engagement, Anniversary) and compute exact live pricing for any guest count.",
    inputSchema: z.object({
      eventTypeSlug: z
        .enum(EVENT_TYPE_SLUGS)
        .optional()
        .describe("Event category slug such as 'wedding', 'birthday', 'corporate-event'."),
      guestCount: z
        .number()
        .int()
        .min(10)
        .max(5000)
        .optional()
        .describe("Expected number of guests to calculate exact total cost including extra guests."),
      maxBudgetBDT: z
        .number()
        .positive()
        .optional()
        .describe("Optional maximum budget in BDT (৳) to filter packages."),
    }),
    execute: async ({ eventTypeSlug, guestCount, maxBudgetBDT }) => {
      try {
        const allPackages = await getSanitizedEventPackages();

        const enriched = allPackages.map((pkg) => {
          const effectiveGuests = guestCount ?? pkg.includedGuests;
          const extraGuests = Math.max(0, effectiveGuests - pkg.includedGuests);
          const estimatedTotalBDT = pkg.basePrice + extraGuests * pkg.pricePerPerson;
          return {
            ...pkg,
            calculatedForGuests: effectiveGuests,
            extraGuests,
            estimatedTotalBDT,
          };
        });

        let matches = enriched.filter((p) => {
          const matchType = !eventTypeSlug || p.eventTypeSlug === eventTypeSlug;
          const matchBudget = !maxBudgetBDT || p.estimatedTotalBDT <= maxBudgetBDT;
          return matchType && matchBudget;
        });

        let fallbackUsed = false;
        if (matches.length === 0) {
          fallbackUsed = true;
          const byType = eventTypeSlug
            ? enriched.filter((p) => p.eventTypeSlug === eventTypeSlug)
            : enriched;
          matches = (byType.length > 0 ? byType : enriched)
            .sort((a, b) => a.estimatedTotalBDT - b.estimatedTotalBDT)
            .slice(0, 4);
        }

        return {
          totalMatched: matches.length,
          fallbackUsed,
          note:
            fallbackUsed && maxBudgetBDT
              ? `No pre-made package fits strictly under ৳${maxBudgetBDT.toLocaleString()}, so showing the closest affordable packages. Consider calling buildCustomEventBudgetPlan for a tailored custom package within budget.`
              : undefined,
          packages: matches.slice(0, 8).map((p) => ({
            name: p.name,
            badge: p.badge,
            eventType: p.eventTypeName,
            basePriceBDT: p.basePrice,
            includedGuests: p.includedGuests,
            extraGuestRateBDT: p.pricePerPerson,
            calculatedForGuests: p.calculatedForGuests,
            estimatedTotalBDT: p.estimatedTotalBDT,
            servicesCount: p.servicesCount,
            dishesCount: p.dishesCount,
            highlights: p.features.slice(0, 4),
            url: p.url,
          })),
        };
      } catch (err) {
        return {
          error: "Unable to fetch live event packages.",
          details: err instanceof Error ? err.message : "Backend unavailable",
          fallbackUrl: "/packages",
        };
      }
    },
  }),

  searchFoodAndCateringMenu: tool({
    description:
      "Search Eventora's 100% Halal per-plate food & catering dishes (Shahi Mutton Kacchi, Polao, Chicken Roast, Beef Rezala, Kababs, Borhani, Firni, Jorda) and compute exact per-person and total catering cost for a given guest count.",
    inputSchema: z.object({
      query: z
        .string()
        .max(80)
        .optional()
        .describe("Dish keyword such as 'kacchi', 'polao', 'roast', 'kabab', 'borhani', 'firni'."),
      maxPricePerPerson: z
        .number()
        .positive()
        .optional()
        .describe("Optional max per-person price in BDT."),
      guestCount: z
        .number()
        .int()
        .min(10)
        .max(5000)
        .optional()
        .describe("Guest count to calculate total dish cost."),
    }),
    execute: async ({ query, maxPricePerPerson, guestCount }) => {
      try {
        const foods = await getSanitizedFoodItems();
        const q = (query || "").trim().toLowerCase();

        let matches = foods.filter((f) => {
          const matchQ =
            !q ||
            f.name.toLowerCase().includes(q) ||
            f.categoryName.toLowerCase().includes(q) ||
            (f.description || "").toLowerCase().includes(q);
          const matchPrice = !maxPricePerPerson || f.pricePerPerson <= maxPricePerPerson;
          return matchQ && matchPrice;
        });

        let fallbackUsed = false;
        if (matches.length === 0) {
          fallbackUsed = true;
          matches = foods;
        }

        const guests = guestCount ?? 100;
        return {
          totalMatched: matches.length,
          fallbackUsed,
          calculatedForGuests: guests,
          dishes: matches.map((f) => ({
            name: f.name,
            category: f.categoryName,
            pricePerPersonBDT: f.pricePerPerson,
            totalForGuestsBDT: f.pricePerPerson * guests,
            dietaryLabels: f.dietaryLabels,
            description: f.description,
          })),
          cateringUrl: "/services?cat=food-catering",
        };
      } catch (err) {
        return {
          error: "Unable to fetch live catering menu.",
          details: err instanceof Error ? err.message : "Backend unavailable",
        };
      }
    },
  }),

  buildCustomEventBudgetPlan: tool({
    description:
      "SMART CUSTOM EVENT BUDGET PLANNER: Given an event type, exact total budget in BDT (e.g. 30000, 50000, 120000), and guest count, dynamically selects real services, optimal price tiers, and catering dishes from the database that fit within the user's exact budget and returns an itemized breakdown + remaining budget + booking links.",
    inputSchema: z.object({
      eventTypeSlug: z
        .enum(EVENT_TYPE_SLUGS)
        .default("birthday")
        .describe("Type of event the user wants to organize."),
      totalBudgetBDT: z
        .number()
        .positive()
        .describe("The user's total target budget in BDT (৳), e.g. 30000."),
      guestCount: z
        .number()
        .int()
        .min(10)
        .max(3000)
        .default(50)
        .describe("Expected number of guests (defaults to 50 if unspecified)."),
      includeFood: z
        .boolean()
        .default(true)
        .describe("Whether to include per-plate catering food dishes in the budget."),
      preferredCategories: z
        .array(z.enum(SERVICE_CATEGORY_SLUGS))
        .optional()
        .describe("Optional priority service categories requested by the user."),
    }),
    execute: async ({
      eventTypeSlug,
      totalBudgetBDT,
      guestCount,
      includeFood,
      preferredCategories,
    }) => {
      try {
        const [allServices, allFoods, allPackages] = await Promise.all([
          getSanitizedServices(),
          getSanitizedFoodItems(),
          getSanitizedEventPackages(),
        ]);

        // Determine priority service order tailored to event type
        const prioritySlugsByEvent: Record<string, string[]> = {
          wedding: [
            "wedding-decoration",
            "photography",
            "fairy-architectural-lighting",
            "makeup-artist",
            "bridal-mehendi-artist",
            "ai-photo-cloud-storage",
            "pyro-fireworks-entry",
            "sound-system-lighting",
            "videography",
          ],
          birthday: [
            "birthday-decoration",
            "cake",
            "photography",
            "fairy-architectural-lighting",
            "ai-photo-cloud-storage",
            "sound-system-lighting",
            "dj-live-music",
          ],
          "get-together": [
            "fairy-architectural-lighting",
            "sound-system-lighting",
            "photography",
            "ai-photo-cloud-storage",
            "stage-decoration",
            "dj-live-music",
          ],
          "corporate-event": [
            "stage-decoration",
            "sound-system-lighting",
            "photography",
            "ai-photo-cloud-storage",
            "vip-protocol-valet",
            "videography",
          ],
          engagement: [
            "stage-decoration",
            "photography",
            "cake",
            "makeup-artist",
            "fairy-architectural-lighting",
            "ai-photo-cloud-storage",
          ],
          anniversary: [
            "stage-decoration",
            "cake",
            "photography",
            "fairy-architectural-lighting",
            "ai-photo-cloud-storage",
            "dj-live-music",
          ],
        };

        const orderedPrioritySlugs = prioritySlugsByEvent[eventTypeSlug] || prioritySlugsByEvent.birthday;

        // Sort candidate services: preferred categories first -> event priority -> cheapest starter tier
        const nonBuffetServices = allServices.filter((s) => s.categorySlug !== "food-catering");
        const rankedServices = [...nonBuffetServices].sort((a, b) => {
          const aPref = preferredCategories?.includes(a.categorySlug as any) ? 0 : 1;
          const bPref = preferredCategories?.includes(b.categorySlug as any) ? 0 : 1;
          if (aPref !== bPref) return aPref - bPref;

          const aIdx = orderedPrioritySlugs.indexOf(a.slug);
          const bIdx = orderedPrioritySlugs.indexOf(b.slug);
          const aRank = aIdx === -1 ? 50 : aIdx;
          const bRank = bIdx === -1 ? 50 : bIdx;
          if (aRank !== bRank) return aRank - bRank;

          const aPrice = a.tiers[0]?.price ?? a.basePrice;
          const bPrice = b.tiers[0]?.price ?? b.basePrice;
          return aPrice - bPrice;
        });

        let remaining = totalBudgetBDT;
        const selectedFoods: Array<{
          name: string;
          pricePerPersonBDT: number;
          guests: number;
          lineTotalBDT: number;
        }> = [];
        let foodTotalBDT = 0;

        // 1. Allocate affordable Catering Combo first if includeFood is true (up to 45% of budget)
        if (includeFood && allFoods.length > 0) {
          const maxFoodBudget = Math.round(totalBudgetBDT * 0.45);
          const desiredFoodSlugs = [
            "polao",
            "chicken-roast",
            "borhani",
            "dessert-firni",
            "jali-kabab",
            "beef-rezala",
            "shahi-mutton-kacchi",
          ];

          const sortedFoods = [...allFoods].sort((a, b) => {
            const ai = desiredFoodSlugs.indexOf(a.slug);
            const bi = desiredFoodSlugs.indexOf(b.slug);
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
          });

          for (const dish of sortedFoods) {
            const dishTotal = dish.pricePerPerson * guestCount;
            if (foodTotalBDT + dishTotal <= maxFoodBudget && selectedFoods.length < 4) {
              selectedFoods.push({
                name: dish.name,
                pricePerPersonBDT: dish.pricePerPerson,
                guests: guestCount,
                lineTotalBDT: dishTotal,
              });
              foodTotalBDT += dishTotal;
            }
          }

          // If budget is very tight and nothing fit in 45%, try fitting at least Polao + Roast up to 60%
          if (selectedFoods.length === 0) {
            const fallbackCap = Math.round(totalBudgetBDT * 0.6);
            const cheapestFoods = [...allFoods].sort(
              (a, b) => a.pricePerPerson - b.pricePerPerson
            );
            for (const dish of cheapestFoods) {
              const dishTotal = dish.pricePerPerson * guestCount;
              if (foodTotalBDT + dishTotal <= fallbackCap && selectedFoods.length < 3) {
                selectedFoods.push({
                  name: dish.name,
                  pricePerPersonBDT: dish.pricePerPerson,
                  guests: guestCount,
                  lineTotalBDT: dishTotal,
                });
                foodTotalBDT += dishTotal;
              }
            }
          }

          remaining -= foodTotalBDT;
        }

        // 2. Pick best-fitting services within remaining budget (using starter tier first)
        const selectedServices: Array<{
          serviceName: string;
          category: string;
          tierName: string;
          pricingModel: string;
          unitPriceBDT: number;
          lineTotalBDT: number;
          highlights: string[];
        }> = [];
        let servicesTotalBDT = 0;

        for (const srv of rankedServices) {
          if (selectedServices.length >= 5) break;
          const est = estimateServiceCost(srv, 0, guestCount, 3, 1);
          if (est.totalCost > 0 && est.totalCost <= remaining) {
            selectedServices.push({
              serviceName: srv.name,
              category: srv.categoryName,
              tierName: est.tierName,
              pricingModel: est.pricingModel,
              unitPriceBDT: est.unitPrice,
              lineTotalBDT: est.totalCost,
              highlights: est.features.slice(0, 3),
            });
            servicesTotalBDT += est.totalCost;
            remaining -= est.totalCost;
          }
        }

        // 3. If plenty of budget remains, upgrade selected services to Premium/Royal tiers!
        if (remaining > 5000 && selectedServices.length > 0) {
          for (let i = 0; i < selectedServices.length; i++) {
            const item = selectedServices[i];
            const srvObj = allServices.find((s) => s.name === item.serviceName);
            if (!srvObj || srvObj.tiers.length < 2) continue;

            // Try Royal (index 2) then Premium (index 1)
            for (const tierIdx of [2, 1]) {
              if (!srvObj.tiers[tierIdx]) continue;
              const upgraded = estimateServiceCost(srvObj, tierIdx, guestCount, 4, 1);
              const diff = upgraded.totalCost - item.lineTotalBDT;
              if (diff > 0 && diff <= remaining) {
                selectedServices[i] = {
                  serviceName: srvObj.name,
                  category: srvObj.categoryName,
                  tierName: upgraded.tierName,
                  pricingModel: upgraded.pricingModel,
                  unitPriceBDT: upgraded.unitPrice,
                  lineTotalBDT: upgraded.totalCost,
                  highlights: upgraded.features.slice(0, 3),
                };
                servicesTotalBDT += diff;
                remaining -= diff;
                break;
              }
            }
          }
        }

        // 4. Find matching ready-made packages for comparison
        const matchingPackages = allPackages
          .filter((p) => p.eventTypeSlug === eventTypeSlug)
          .map((p) => {
            const extra = Math.max(0, guestCount - p.includedGuests);
            return {
              name: p.name,
              badge: p.badge,
              estimatedTotalBDT: p.basePrice + extra * p.pricePerPerson,
              includedGuests: p.includedGuests,
              url: p.url,
            };
          })
          .sort((a, b) => a.estimatedTotalBDT - b.estimatedTotalBDT)
          .slice(0, 2);

        const grandTotalBDT = servicesTotalBDT + foodTotalBDT;

        return {
          eventType: eventTypeSlug,
          targetBudgetBDT: totalBudgetBDT,
          guestCount,
          planSummary: {
            servicesTotalBDT,
            foodTotalBDT,
            grandTotalBDT,
            remainingBudgetBDT: Math.max(0, totalBudgetBDT - grandTotalBDT),
            fitsWithinBudget: grandTotalBDT <= totalBudgetBDT && grandTotalBDT > 0,
          },
          recommendedServices: selectedServices,
          recommendedCateringMenu: selectedFoods,
          closestReadyMadePackages: matchingPackages,
          nextStepLinks: {
            openCustomBuilder: "/dashboard",
            exploreCategoryHub: `/events/${eventTypeSlug}`,
            browseAllServices: "/services",
          },
        };
      } catch (err) {
        return {
          error: "Could not compute custom budget plan from live database.",
          details: err instanceof Error ? err.message : "Backend unavailable",
          fallbackUrl: "/dashboard",
        };
      }
    },
  }),

  checkEventDateAvailability: tool({
    description:
      "Check live event booking availability on Eventora for a specific date (YYYY-MM-DD) or see busy dates and daily booking capacity.",
    inputSchema: z.object({
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
        .optional()
        .describe("Target event date in YYYY-MM-DD format."),
    }),
    execute: async ({ date }) => {
      try {
        const availability = await getSanitizedDateAvailability();

        if (date) {
          const entry = availability.dates[date];
          return {
            requestedDate: date,
            isAvailable: !entry || !entry.isFull,
            existingBookingsOnDate: entry?.total ?? 0,
            confirmedOnDate: entry?.confirmed ?? 0,
            dailyLimit: availability.maxEventsPerDay,
            allowSameDateRequests: availability.allowSameDateRequests,
            bookingUrl: "/dashboard",
          };
        }

        const busyDates = Object.entries(availability.dates)
          .filter(([, info]) => info.isFull)
          .map(([d, info]) => ({ date: d, totalBookings: info.total }))
          .slice(0, 10);

        return {
          dailyLimit: availability.maxEventsPerDay,
          allowSameDateRequests: availability.allowSameDateRequests,
          busyDatesCount: busyDates.length,
          busyDates,
          bookingUrl: "/dashboard",
        };
      } catch (err) {
        return {
          error: "Could not check live date availability right now.",
          details: err instanceof Error ? err.message : "Backend unavailable",
        };
      }
    },
  }),
};
