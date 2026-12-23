import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Package } from 'lucide-react-native';
import { AddressRow, formatPrice } from './OrderCard';
import { colors, ui } from './theme';

 function MissionOfferCard({ offer, onAccept, onRefuse, disabled }) {
  console.log('RENDER MissionOfferCard :', offer.id);
  const order = offer.commande;
  if (!order) return null;
  const date = order.created_at ? new Date(order.created_at) : null;
  const validDate = date && !Number.isNaN(date.getTime());
  return <View style={ui.card}>
    <View style={ui.row}>
      <View style={ui.iconBox}><Package size={26} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={ui.heading}>{order.nom_livraison || 'Offre de mission'}</Text>
        <Text style={[ui.muted, { textTransform: 'capitalize' }]}>{order.type_commande}</Text>
        {validDate && <Text style={ui.muted}>{date.toLocaleDateString('fr-FR')}</Text>}
      </View>
    </View>
    <View style={ui.divider} />
    <AddressRow label="Point de retrait" name={order.nom_retrait} address={order.adresse_retrait} pickup />
    <AddressRow label="Point de dépôt" name={order.nom_livraison} address={order.adresse_livraison} />
    <View style={ui.divider} />
    <View style={ui.between}>
      <Text style={ui.muted}>Distance : {order.distanceKM ?? '—'} km</Text>
      <Text style={{ color: colors.primary, fontSize: 20, fontWeight: '700' }}>{formatPrice(order.prixLivraison ?? order.prix)}</Text>
    </View>
    <View style={[ui.row, { marginTop: 16, opacity: disabled ? .5 : 1 }]}>
      <Pressable disabled={disabled} style={[ui.button, { flex: 1 }]} onPress={() => onAccept(offer.id)}>
        <Text style={ui.buttonText}>Accepter</Text>
      </Pressable>
      <Pressable disabled={disabled} style={[ui.button, { flex: 1, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' }]} onPress={() => onRefuse(offer.id)}>
        <Text style={{ color: colors.danger, fontWeight: '700' }}>Refuser</Text>
      </Pressable>
    </View>
  </View>;
}
export default React.memo(MissionOfferCard);