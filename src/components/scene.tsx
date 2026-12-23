import React from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

const XML = `<svg viewBox="0 0 640 270" xmlns="http://www.w3.org/2000/svg">
  <rect y="0" width="640" height="270" fill="none"/>
  <g><rect x="34" y="18" width="104" height="118" rx="4" fill="#fff" opacity=".75"/><path d="M34 90 70 62l28 22 40-34v82a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4z" fill="#e9a9a4"/><path d="M86 18v118M34 77h104" stroke="#a8485c" stroke-width="4"/><rect x="34" y="18" width="104" height="118" rx="4" fill="none" stroke="#a8485c" stroke-width="5"/></g>
  <g><circle cx="566" cy="56" r="32" fill="#fff" stroke="#a8485c" stroke-width="6"/><path d="M566 36v20l13 9" fill="none" stroke="#540d21" stroke-width="4" stroke-linecap="round"/></g>
  <g><path d="M108 226c0-48 26-68 62-68s62 20 62 68z" fill="#3c5a78"/><path d="M196 163c22 9 36 29 36 63h-28z" fill="#2c465f"/><path d="m154 158 16 26 16-26z" fill="#fff"/><path d="m166 172 4 38 6-8-2-30z" fill="#761631"/><rect x="157" y="132" width="26" height="32" rx="11" fill="#c98a68"/><ellipse cx="170" cy="112" rx="31" ry="36" fill="#dfa382"/><path d="M137 112c-5-38 14-51 35-51 24 0 37 17 31 50-4-18-12-25-20-27-17 5-34 2-39 8-4 5-5 12-7 20z" fill="#5b5350"/><path d="M145 120c2 30 48 30 50 0-10 10-40 10-50 0z" fill="#5b5350"/><circle cx="159" cy="111" r="3"/><circle cx="181" cy="111" r="3"/><path d="M162 130q8 5 16 0" stroke="#fff" stroke-width="3" fill="none"/></g>
  <g><path d="M250 226c0-54 30-74 70-74s70 20 70 74z" fill="#761631"/><path d="M352 157c25 11 38 34 38 69h-32z" fill="#540d21"/><path d="M276 118c-10-60 18-82 46-82s54 24 42 86c-3 20-2 34 4 44-20 10-80 10-96 0 6-12 6-28 4-48z" fill="#2b1519"/><path d="m302 153 18 24 18-24z" fill="#ffe3df"/><rect x="306" y="126" width="28" height="34" rx="12" fill="#a4684a"/><ellipse cx="320" cy="104" rx="32" ry="38" fill="#bd7d5b"/><path d="M288 98c4-30 24-40 40-38 16 1 24 16 25 36-20-2-34-12-42-22-4 12-12 20-23 24z" fill="#2b1519"/><circle cx="309" cy="104" r="3.2"/><circle cx="332" cy="104" r="3.2"/><path d="M310 122q10 9 20 0z" fill="#fff"/></g>
  <g><path d="M408 226c0-48 26-68 62-68s62 20 62 68z" fill="#d8893b"/><path d="M496 163c22 9 36 29 36 63h-28z" fill="#b56c25"/><path d="m452 158 18 20 18-20z" fill="#fff"/><rect x="457" y="132" width="26" height="32" rx="11" fill="#dba78a"/><ellipse cx="470" cy="112" rx="31" ry="35" fill="#f0c3a7"/><path d="M438 118c-8-42 12-58 34-58 24 0 38 20 30 58-2-14-7-24-14-30-14 6-32 4-40 2-6 8-9 18-10 28z" fill="#c9c1bd"/><g fill="none" stroke="#340714" stroke-width="3"><circle cx="458" cy="112" r="9"/><circle cx="482" cy="112" r="9"/><path d="M467 112h6"/></g><circle cx="458" cy="112" r="2.6"/><circle cx="482" cy="112" r="2.6"/><path d="M462 131q8 4 16 0" stroke="#8b3f36" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <path d="M0 214h640v56H0z" fill="#a8485c"/><path d="M0 214h640v10H0z" fill="#c9707f"/>
  <g><path d="m128 226 66-2 8 22-80 2z" fill="#fff"/><path d="m140 232 44-1M138 239l52-1" stroke="#d3a9ae" stroke-width="3"/><path d="m286 226 70-1 6 22-84 1z" fill="#fff"/><path d="m296 232 50-1M294 239l40-1" stroke="#d3a9ae" stroke-width="3"/><path d="m362 240 32-10" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/><path d="M548 196h26l-4 42h-18z" fill="#fff" opacity=".55"/><path d="M550 212h22l-2 26h-18z" fill="#bfe0ea"/></g>
 </svg>`;

/** The three examiners at their table. */
export function Scene() {
  return (
    <View style={{ width: '100%', aspectRatio: 640 / 270 }} accessible={false} importantForAccessibility="no-hide-descendants">
      <SvgXml xml={XML} width="100%" height="100%" />
    </View>
  );
}
