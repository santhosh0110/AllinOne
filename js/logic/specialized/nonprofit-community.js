/**
 * Pure domain logic for Nonprofit & Community (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function trackCampaignRunRate({ campaignGoal = 50000, raisedSoFar = 31500, daysElapsed = 18, daysRemaining = 12 }) {
  const goal = reqNum(campaignGoal, 'Fundraising goal', { min: 1, max: 1e10 });
  const raised = reqNum(raisedSoFar, 'Raised to date', { min: 0, max: 1e10 });
  const elapsed = reqNum(daysElapsed, 'Campaign days elapsed', { min: 1, max: 3650 });
  const rem = reqNum(daysRemaining, 'Days remaining', { min: 0, max: 3650 });
  const dailyPace = raised / elapsed;
  const projectedFinal = raised + dailyPace * rem;
  const gap = Math.max(0, goal - raised);
  return {
    percentFunded: Number(((raised / goal) * 100).toFixed(1)),
    currentDailyPace: Number(dailyPace.toFixed(2)),
    requiredDailyPace: rem > 0 ? Number((gap / rem).toFixed(2)) : Number(gap.toFixed(2)),
    projectedEndTotal: Number(projectedFinal.toFixed(2))
  };
}

export function calcMatchingGiftImpact({ individualDonations = 8400, matchMultiplier = 1, maxMatchCap = 10000 }) {
  const don = reqNum(individualDonations, 'Eligible donations', { min: 0, max: 1e9 });
  const mult = reqNum(matchMultiplier, 'Match ratio (e.g. 1 for 1:1)', { min: 0.1, max: 10 });
  const cap = reqNum(maxMatchCap, 'Sponsor match cap', { min: 0, max: 1e9 });
  const matchedFunds = Math.min(don * mult, cap);
  return {
    sponsorMatchAmount: Number(matchedFunds.toFixed(2)),
    combinedCampaignTotal: Number((don + matchedFunds).toFixed(2)),
    remainingMatchCap: Number(Math.max(0, cap - matchedFunds).toFixed(2))
  };
}

export function calcVolunteerHoursValue({ volunteerCount = 45, hoursPerVolunteer = 6, hourlyBenchmarkValue = 33.49 }) {
  const cnt = reqNum(volunteerCount, 'Active volunteers', { min: 1, max: 1e6 });
  const hrs = reqNum(hoursPerVolunteer, 'Average hours / volunteer', { min: 0.1, max: 5000 });
  const val = reqNum(hourlyBenchmarkValue, 'Hourly volunteer value benchmark', { min: 1, max: 500 });
  const totalHours = cnt * hrs;
  return {
    totalVolunteerHours: Number(totalHours.toFixed(1)),
    economicInKindValue: Number((totalHours * val).toFixed(2)),
    equivalentFullTimeStaff: Number((totalHours / 2080).toFixed(2))
  };
}

export function calcGrantProgramRatio({ totalBudget = 120000, directProgramSpend = 98400, fundraisingOverhead = 9600, adminOverhead = 12000 }) {
  const tot = reqNum(totalBudget, 'Total annual expenses', { min: 1, max: 1e11 });
  const prog = reqNum(directProgramSpend, 'Direct program expenses', { min: 0, max: tot });
  const fund = reqNum(fundraisingOverhead, 'Fundraising costs', { min: 0, max: tot });
  const adm = reqNum(adminOverhead, 'General management/admin', { min: 0, max: tot });
  const programPct = (prog / tot) * 100;
  return {
    programEfficiencyPct: Number(programPct.toFixed(1)),
    overheadCombinedPct: Number((((fund + adm) / tot) * 100).toFixed(1)),
    ratingBadge: programPct >= 75 ? 'Meets ≥75% Charity Benchmark' : 'Above 25% Overhead'
  };
}

export function calcDonorRetentionRate({ priorYearDonors = 600, repeatDonorsThisYear = 294 }) {
  const prev = reqNum(priorYearDonors, 'Prior-year donors', { min: 1, max: 1e8 });
  const rep = reqNum(repeatDonorsThisYear, 'Retained repeat donors', { min: 0, max: prev });
  const retentionPct = (rep / prev) * 100;
  return {
    donorRetentionPct: Number(retentionPct.toFixed(1)),
    lapsedDonors: prev - rep,
    churnPct: Number((100 - retentionPct).toFixed(1))
  };
}

export function calcEventTicketNetProceeds({ venueAndCateringCost = 6500, ticketPrice = 75, expectedAttendees = 180, platformFeePct = 3.5, auctionOrRaffleNet = 2400 }) {
  const cost = reqNum(venueAndCateringCost, 'Fixed event cost', { min: 0, max: 1e9 });
  const price = reqNum(ticketPrice, 'Ticket price', { min: 0.01, max: 1e6 });
  const att = reqNum(expectedAttendees, 'Expected guests', { min: 1, max: 1e6 });
  const fee = reqNum(platformFeePct, 'Ticketing fee (%)', { min: 0, max: 25 });
  const extra = reqNum(auctionOrRaffleNet, 'Sponsor / auction net', { min: 0, max: 1e9 });
  const netTicketUnit = price * (1 - fee / 100);
  const netProceeds = netTicketUnit * att + extra - cost;
  return {
    breakEvenTickets: Math.ceil(cost / netTicketUnit),
    grossTicketSales: Number((price * att).toFixed(2)),
    netMissionProceeds: Number(netProceeds.toFixed(2))
  };
}

export function calcEndowmentAnnualDraw({ fundPrincipal = 500000, annualSpendRulePct = 4.5, scholarshipAwardSize = 2500 }) {
  const prin = reqNum(fundPrincipal, 'Endowment principal', { min: 1, max: 1e12 });
  const draw = reqNum(annualSpendRulePct, 'Annual draw rule (%)', { min: 0.1, max: 20 });
  const award = reqNum(scholarshipAwardSize, 'Per-recipient grant size', { min: 1, max: prin });
  const annualDisbursement = (prin * draw) / 100;
  return {
    annualAvailableGrantPool: Number(annualDisbursement.toFixed(2)),
    fullScholarshipsFunded: Math.floor(annualDisbursement / award),
    unallocatedRemainder: Number((annualDisbursement % award).toFixed(2))
  };
}

export function planSponsorshipTiers({ goldSponsorsCount = 2, goldPrice = 5000, silverSponsorsCount = 4, silverPrice = 2000, bronzeSponsorsCount = 8, bronzePrice = 750 }) {
  const totalRevenue =
    reqNum(goldSponsorsCount, 'Gold sponsors', { min: 0, max: 1000 }) * reqNum(goldPrice, 'Gold tier price', { min: 0, max: 1e8 }) +
    reqNum(silverSponsorsCount, 'Silver sponsors', { min: 0, max: 1000 }) * reqNum(silverPrice, 'Silver tier price', { min: 0, max: 1e8 }) +
    reqNum(bronzeSponsorsCount, 'Bronze sponsors', { min: 0, max: 5000 }) * reqNum(bronzePrice, 'Bronze tier price', { min: 0, max: 1e8 });
  const totalSponsors = Number(goldSponsorsCount) + Number(silverSponsorsCount) + Number(bronzeSponsorsCount);
  return {
    totalSponsorRevenue: Number(totalRevenue.toFixed(2)),
    totalSponsors,
    avgContribution: totalSponsors > 0 ? Number((totalRevenue / totalSponsors).toFixed(2)) : 0
  };
}

export function calcRecurringDonorLtv({ monthlyGift = 35, avgRetentionMonths = 34, processingFeePct = 2.5 }) {
  const gift = reqNum(monthlyGift, 'Monthly recurring gift', { min: 1, max: 1e6 });
  const mos = reqNum(avgRetentionMonths, 'Average donor lifespan (months)', { min: 1, max: 600 });
  const fee = reqNum(processingFeePct, 'Payment processing (%)', { min: 0, max: 20 });
  const grossLtv = gift * mos;
  const netLtv = grossLtv * (1 - fee / 100);
  return {
    annualizedGift: Number((gift * 12).toFixed(2)),
    grossLifetimeValue: Number(grossLtv.toFixed(2)),
    netLifetimeValue: Number(netLtv.toFixed(2))
  };
}

export function calcCommunitySupplyKits({ donorBudget = 3600, kitItemCost = 14.5, packagingOverheadPct = 8 }) {
  const bud = reqNum(donorBudget, 'Available supply budget', { min: 1, max: 1e9 });
  const cost = reqNum(kitItemCost, 'Direct cost / kit', { min: 0.1, max: 1e6 });
  const pack = reqNum(packagingOverheadPct, 'Logistics & packing (%)', { min: 0, max: 50 });
  const fullyLoadedCost = cost * (1 + pack / 100);
  const kits = Math.floor(bud / fullyLoadedCost);
  return {
    loadedCostPerKit: Number(fullyLoadedCost.toFixed(2)),
    totalCompleteKits: kits,
    remainingBudget: Number((bud - kits * fullyLoadedCost).toFixed(2))
  };
}
