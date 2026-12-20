import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Truck,
  Check,
  PackageCheck,
  MapPin,
} from 'lucide-react-native';

// Optional: if you have `react-native-maps` installed, uncomment below
// import MapView, { Marker, Polyline } from 'react-native-maps';

const TRACKING_STEPS = [
  { key: 'assigned', label: 'Livreur assigné', completed: true },
  { key: 'picked_up', label: 'Commande retrait', completed: true },
  { key: 'delivered', label: 'Commande livrée', completed: false },
];

export default function DeliveryTrackingScreen({ navigation, route }) {
  const deliveryTitle = route?.params?.title || 'Livraison A';
  const statusLabel = route?.params?.status || 'En cours';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <View style={styles.container}>
        {/* Top Back Bar */}
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.75}
          onPress={() => navigation?.goBack()}
        >
          <ArrowLeft color="#0F172A" size={22} />
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>

        {/* Header: Title + Status Badge */}
        <View style={styles.headerRow}>
          <Text style={styles.screenTitle}>{deliveryTitle}</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>{statusLabel}</Text>
          </View>
        </View>

        {/* Segmented Switcher: Information / Suivre (Active) */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={styles.segmentBtn}
            activeOpacity={0.85}
            onPress={() =>
              navigation?.replace('DeliveryInformationScreen', {
                id: route?.params?.id,
                title: deliveryTitle,
                status: statusLabel,
              })
            }
          >
            <Text style={styles.segmentText}>Information</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, styles.segmentBtnActive]}
            activeOpacity={0.85}
          >
            <Text style={[styles.segmentText, styles.segmentTextActive]}>
              Suivre
            </Text>
          </TouchableOpacity>
        </View>

        {/* Full-Height Map + Stepper Card (stops ~14px above CustomTabBar) */}
        <View style={styles.trackingCard}>
          {/* Map Area fills all available vertical space */}
          <View style={styles.mapContainer}>
            {/* Replace this placeholder with <MapView style={StyleSheet.absoluteFillObject} ... /> */}
            <View style={styles.mapBadge}>
              <MapPin color="#16793E" size={16} />
              <Text style={styles.mapTitle}>Casablanca — Suivi en direct</Text>
            </View>
            <Text style={styles.mapSubtitle}>
              Intégrez MapView (react-native-maps) ici pour la carte plein écran
            </Text>
          </View>

          {/* Bottom Stepper Strip */}
          <View style={styles.stepperBanner}>
            <View style={styles.courierBadge}>
              <Truck color="#16793E" size={22} strokeWidth={2.2} />
            </View>

            <View style={styles.stepsRow}>
              {TRACKING_STEPS.map((step, index) => {
                const isLast = index === TRACKING_STEPS.length - 1;

                return (
                  <React.Fragment key={step.key}>
                    <View style={styles.stepItem}>
                      <View
                        style={[
                          styles.stepCircle,
                          step.completed
                            ? styles.stepCircleCompleted
                            : styles.stepCirclePending,
                        ]}
                      >
                        {step.completed ? (
                          <Check color="#FFFFFF" size={14} strokeWidth={3} />
                        ) : (
                          <PackageCheck color="#4B5563" size={14} />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.stepLabel,
                          step.completed && styles.stepLabelCompleted,
                        ]}
                        numberOfLines={2}
                      >
                        {step.label}
                      </Text>
                    </View>

                    {!isLast && (
                      <View
                        style={[
                          styles.connector,
                          TRACKING_STEPS[index + 1].completed
                            ? styles.connectorActive
                            : styles.connectorInactive,
                        ]}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    // CustomTabBar is 68px tall + 16px from bottom = 84px.
    // 98px leaves a clean 14px gap right above the floating bottom bar.
    paddingBottom: 98,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 10,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  statusPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B45309',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 4,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#16793E',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  trackingCard: {
    flex: 1, // Stretches to occupy all remaining height down to paddingBottom (98px)
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  mapContainer: {
    flex: 1, // Map fills everything inside trackingCard above the stepper banner
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  mapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  mapSubtitle: {
    fontSize: 12.5,
    color: '#475569',
    textAlign: 'center',
  },
  stepperBanner: {
    backgroundColor: '#DCFCE7',
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  courierBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  stepsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 68,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepCircleCompleted: {
    backgroundColor: '#16793E',
  },
  stepCirclePending: {
    backgroundColor: '#E5E7EB',
  },
  stepLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
  },
  stepLabelCompleted: {
    color: '#111827',
    fontWeight: '700',
  },
  connector: {
    height: 2,
    flex: 1,
    marginTop: 11,
  },
  connectorActive: {
    backgroundColor: '#16793E',
  },
  connectorInactive: {
    backgroundColor: '#9CA3AF',
  },
});