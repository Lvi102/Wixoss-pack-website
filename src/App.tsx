import React, { useState, useEffect, useMemo } from 'react';
import { WixossCard, BoosterSet } from './types/wixoss';
import { UserAccount } from './types/account';
import { WIXOSS_BOOSTER_SETS } from './data/wixossSets';
import { Navbar, NavTab } from './components/Navbar';
import { PackOpener } from './components/PackOpener';
import { CustomPackBuilder } from './components/CustomPackBuilder';
import { Collection } from './components/Collection';
import { CardModal } from './components/CardModal';
import { AccountModal } from './components/AccountModal';
import { ProbabilityTracker } from './components/ProbabilityTracker';
import { getActiveAccount, saveActiveAccount } from './utils/accountManager';
import { deriveRarityCountsFromCollection } from './utils/probabilityAnalytics';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('pack');
  const [selectedSet, setSelectedSet] = useState<BoosterSet>(WIXOSS_BOOSTER_SETS[0]);
  const [inspectedCard, setInspectedCard] = useState<WixossCard | null>(null);

  // Active User Account state
  const [account, setAccount] = useState<UserAccount>(() => getActiveAccount());
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isProbabilityModalOpen, setIsProbabilityModalOpen] = useState(false);

  // User Collection & Stats derived from active account
  const collection = account.collection || {};
  const stats = account.stats;

  // Persist changes to active account in registry
  useEffect(() => {
    saveActiveAccount(account);
  }, [account]);

  // Aggregate global lifetime rarity counts across all opened packs
  const globalRarityCounts = useMemo(() => {
    if (stats.rarityCounts && Object.values(stats.rarityCounts).some((v) => Number(v) > 0)) {
      return stats.rarityCounts;
    }
    return deriveRarityCountsFromCollection(collection);
  }, [stats.rarityCounts, collection]);

  // Handler for opening single pack
  const handleCardsOpened = (cards: WixossCard[], cost: number) => {
    setAccount(prev => {
      const updatedCollection = { ...prev.collection };
      const updatedAcquisitionDates = { ...(prev.cardAcquisitionDates || {}) };
      const now = new Date().toISOString();
      const updatedRarityCounts = {
        ...(prev.stats.rarityCounts || deriveRarityCountsFromCollection(prev.collection))
      };

      cards.forEach(c => {
        updatedCollection[c.id] = (updatedCollection[c.id] || 0) + 1;
        if (!updatedAcquisitionDates[c.id]) {
          updatedAcquisitionDates[c.id] = now;
        }
        if (c.rarity) {
          updatedRarityCounts[c.rarity] = (updatedRarityCounts[c.rarity] || 0) + 1;
        }
      });

      const newUltraHits = cards.filter(c => ['SCR', 'SEC', 'UR', 'LRP', 'DiR', 'UAR'].includes(c.rarity));
      const existingHof = prev.hallOfFame || [];
      let updatedHof = existingHof;

      if (newUltraHits.length > 0) {
        const ids = new Set(existingHof.map(p => p.id));
        const filtered = newUltraHits.filter(u => !ids.has(u.id));
        updatedHof = [...filtered, ...existingHof].slice(0, 12);
      }

      const secretsCount = cards.filter(c => ['SEC', 'SCR', 'UR', 'UAR'].includes(c.rarity)).length;
      const lrigRaresCount = cards.filter(c => ['LR', 'LRP', 'DiR', 'LRe'].includes(c.rarity)).length;
      const superRaresCount = cards.filter(c => c.rarity === 'SR' || c.rarity === 'SRP').length;

      const updatedStats = {
        ...prev.stats,
        totalPacksOpened: (prev.stats.totalPacksOpened || 0) + 1,
        totalSpent: (prev.stats.totalSpent || 0) + cost,
        secretsCount: (prev.stats.secretsCount || 0) + secretsCount,
        lrigRaresCount: (prev.stats.lrigRaresCount || 0) + lrigRaresCount,
        superRaresCount: (prev.stats.superRaresCount || 0) + superRaresCount,
        rarityCounts: updatedRarityCounts
      };

      return {
        ...prev,
        collection: updatedCollection,
        cardAcquisitionDates: updatedAcquisitionDates,
        stats: updatedStats,
        hallOfFame: updatedHof
      };
    });
  };

  // Handler for mass opening box/case
  const handleMassCardsOpened = (cards: WixossCard[], totalCost: number) => {
    setAccount(prev => {
      const updatedCollection = { ...prev.collection };
      const updatedAcquisitionDates = { ...(prev.cardAcquisitionDates || {}) };
      const now = new Date().toISOString();
      const updatedRarityCounts = {
        ...(prev.stats.rarityCounts || deriveRarityCountsFromCollection(prev.collection))
      };

      cards.forEach(c => {
        updatedCollection[c.id] = (updatedCollection[c.id] || 0) + 1;
        if (!updatedAcquisitionDates[c.id]) {
          updatedAcquisitionDates[c.id] = now;
        }
        if (c.rarity) {
          updatedRarityCounts[c.rarity] = (updatedRarityCounts[c.rarity] || 0) + 1;
        }
      });

      const packsCount = Math.round(cards.length / 8);
      const boxesCount = Math.round(packsCount / selectedSet.packsPerBox);
      const newUltraHits = cards.filter(c => ['SCR', 'SEC', 'UR', 'LRP', 'DiR', 'UAR'].includes(c.rarity));
      const existingHof = prev.hallOfFame || [];
      let updatedHof = existingHof;

      if (newUltraHits.length > 0) {
        const ids = new Set(existingHof.map(p => p.id));
        const filtered = newUltraHits.filter(u => !ids.has(u.id));
        updatedHof = [...filtered, ...existingHof].slice(0, 12);
      }

      const secretsCount = cards.filter(c => ['SEC', 'SCR', 'UR', 'UAR'].includes(c.rarity)).length;
      const lrigRaresCount = cards.filter(c => ['LR', 'LRP', 'DiR', 'LRe'].includes(c.rarity)).length;
      const superRaresCount = cards.filter(c => c.rarity === 'SR' || c.rarity === 'SRP').length;

      const updatedStats = {
        ...prev.stats,
        totalPacksOpened: (prev.stats.totalPacksOpened || 0) + packsCount,
        totalBoxesOpened: (prev.stats.totalBoxesOpened || 0) + boxesCount,
        totalSpent: (prev.stats.totalSpent || 0) + totalCost,
        secretsCount: (prev.stats.secretsCount || 0) + secretsCount,
        lrigRaresCount: (prev.stats.lrigRaresCount || 0) + lrigRaresCount,
        superRaresCount: (prev.stats.superRaresCount || 0) + superRaresCount,
        rarityCounts: updatedRarityCounts
      };

      return {
        ...prev,
        collection: updatedCollection,
        cardAcquisitionDates: updatedAcquisitionDates,
        stats: updatedStats,
        hallOfFame: updatedHof
      };
    });
  };

  const handleUpdateCardQuantity = (cardId: string, count: number) => {
    setAccount(prev => {
      const updatedCollection = { ...prev.collection };
      const updatedAcquisitionDates = { ...(prev.cardAcquisitionDates || {}) };
      if (count <= 0) {
        delete updatedCollection[cardId];
        delete updatedAcquisitionDates[cardId];
      } else {
        updatedCollection[cardId] = count;
        if (!updatedAcquisitionDates[cardId]) {
          updatedAcquisitionDates[cardId] = new Date().toISOString();
        }
      }
      return {
        ...prev,
        collection: updatedCollection,
        cardAcquisitionDates: updatedAcquisitionDates
      };
    });
  };

  const handleResetCollection = (options?: { resetStats?: boolean; setId?: string }) => {
    setAccount(prev => {
      let updatedCollection: Record<string, number> = {};
      const updatedAcquisitionDates = { ...(prev.cardAcquisitionDates || {}) };

      if (options?.setId && options.setId !== 'all') {
        const setToReset = WIXOSS_BOOSTER_SETS.find(s => s.id === options.setId);
        const cardIdsToRemove = new Set(setToReset ? setToReset.cards.map(c => c.id) : []);
        updatedCollection = { ...prev.collection };
        for (const id of cardIdsToRemove) {
          delete updatedCollection[id];
          delete updatedAcquisitionDates[id];
        }
      } else {
        updatedCollection = {};
        for (const id of Object.keys(updatedAcquisitionDates)) {
          delete updatedAcquisitionDates[id];
        }
      }

      const updatedRarityCounts = deriveRarityCountsFromCollection(updatedCollection);

      const updatedStats = options?.resetStats
        ? {
            totalPacksOpened: 0,
            totalBoxesOpened: 0,
            totalSpent: 0,
            secretsCount: 0,
            lrigRaresCount: 0,
            superRaresCount: 0,
            rarityCounts: {}
          }
        : {
            ...prev.stats,
            rarityCounts: updatedRarityCounts
          };

      return {
        ...prev,
        collection: updatedCollection,
        cardAcquisitionDates: updatedAcquisitionDates,
        hallOfFame: options?.resetStats ? [] : prev.hallOfFame,
        stats: updatedStats
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#E4E4EB] font-sans flex flex-col selection:bg-fuchsia-500 selection:text-white">
      {/* NAVBAR */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalPacksOpened={stats.totalPacksOpened || 0}
        totalCardsCollected={Object.keys(collection).length}
        account={account}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onOpenProbabilityTracker={() => setIsProbabilityModalOpen(true)}
      />

      {/* MAIN CONTENT VIEW */}
      <main className="flex-1 pb-16 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
        {activeTab === 'pack' && (
          <PackOpener
            selectedSet={selectedSet}
            onSelectSet={setSelectedSet}
            onCardsOpened={handleCardsOpened}
            onMassCardsOpened={handleMassCardsOpened}
            onOpenCardDetails={setInspectedCard}
            onNavigateToCollection={() => setActiveTab('collection')}
            onNavigateToCustomPack={() => setActiveTab('custom-pack')}
            globalRarityCounts={globalRarityCounts}
            totalLifetimePacks={stats.totalPacksOpened || 0}
            onOpenProbabilityTracker={() => setIsProbabilityModalOpen(true)}
            playerLevel={account.level}
            onOpenAccountModal={() => setIsAccountModalOpen(true)}
          />
        )}

        {activeTab === 'custom-pack' && (
          <CustomPackBuilder
            onCardsOpened={(cards, cost) => handleCardsOpened(cards, cost)}
            onOpenCardDetails={setInspectedCard}
            onNavigateToCollection={() => setActiveTab('collection')}
          />
        )}

        {activeTab === 'collection' && (
          <Collection
            collection={collection}
            acquisitionDates={account.cardAcquisitionDates}
            onOpenCardDetails={setInspectedCard}
            onUpdateQuantity={handleUpdateCardQuantity}
            onResetCollection={handleResetCollection}
            onNavigateToSimulator={() => setActiveTab('pack')}
            globalRarityCounts={globalRarityCounts}
            totalLifetimePacks={stats.totalPacksOpened || 0}
            onOpenProbabilityTracker={() => setIsProbabilityModalOpen(true)}
          />
        )}
      </main>

      {/* CARD INSPECTOR MODAL */}
      <CardModal
        card={inspectedCard}
        onClose={() => setInspectedCard(null)}
        ownedCount={inspectedCard ? collection[inspectedCard.id] || 0 : 0}
        onUpdateQuantity={handleUpdateCardQuantity}
      />

      {/* ACCOUNT & NUMERIC DATA TRANSFER MODAL */}
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        account={account}
        onAccountChange={setAccount}
      />

      {/* GLOBAL LIFETIME PROBABILITY TRACKER MODAL */}
      {isProbabilityModalOpen && (
        <ProbabilityTracker
          rarityCounts={globalRarityCounts}
          totalPacks={stats.totalPacksOpened || 0}
          cardsPerPack={selectedSet.cardsPerPack}
          setId={selectedSet.id}
          title="Lifetime Probability & Rate Tracker"
          subtitle="All opened packs across your account compared to Takara Tomy official drop rates"
          isModal={true}
          onClose={() => setIsProbabilityModalOpen(false)}
          onNavigateToSimulator={() => {
            setIsProbabilityModalOpen(false);
            setActiveTab('pack');
          }}
        />
      )}

      {/* FOOTER */}
      <footer className="w-full py-5 border-t border-white/[0.06] bg-[#0A0A0E] text-center text-[11px] uppercase tracking-widest text-white/40">
        <p>WIXOSS TCG Simulator • © Takara Tomy / Selector Project</p>
      </footer>
    </div>
  );
}
