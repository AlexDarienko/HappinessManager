import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { palette, radii, spacing } from '../theme';

export default function ProfileScreen() {
  const { language, setLanguage, t } = useLanguage();
  return <View style={styles.container}>
    <Text style={styles.caption}>{t('profileCaption')}</Text><Text style={styles.title}>{t('profileTitle')}</Text>
    <View style={styles.card}><Text style={styles.label}>{t('language')}</Text><Text style={styles.hint}>{t('languageHint')}</Text>
      <View style={styles.options}>{(['uk', 'en'] as const).map((item) => <Pressable key={item} onPress={() => setLanguage(item)} style={[styles.option, language === item && styles.optionActive]}><Text style={[styles.optionText, language === item && styles.optionTextActive]}>{item === 'uk' ? t('ukrainian') : t('english')}</Text></Pressable>)}</View>
    </View>
  </View>;
}
const styles = StyleSheet.create({ container:{flex:1,backgroundColor:palette.bg,paddingHorizontal:spacing.lg,paddingTop:64},caption:{color:palette.muted,fontSize:12,letterSpacing:1.2,textTransform:'uppercase'},title:{color:palette.text,fontSize:34,fontWeight:'700',marginTop:spacing.xs,marginBottom:spacing.xl},card:{backgroundColor:palette.card,borderRadius:radii.lg,borderWidth:1,borderColor:palette.border,padding:spacing.lg},label:{color:palette.text,fontSize:18,fontWeight:'700'},hint:{color:palette.muted,fontSize:14,lineHeight:20,marginTop:spacing.xs},options:{flexDirection:'row',gap:spacing.sm,marginTop:spacing.lg},option:{flex:1,minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:radii.md,backgroundColor:palette.bgSoft,borderWidth:1,borderColor:palette.border},optionActive:{backgroundColor:palette.primary,borderColor:palette.primary},optionText:{color:palette.text,fontWeight:'600'},optionTextActive:{color:palette.bg,fontWeight:'700'} });
