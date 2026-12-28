/**
 * SEC Filing Intelligence's real index, exported on 2026-12-27 from the ChromaDB copy its evaluation used.
 * `letters` has one character per passage, in filing order: the first letter or digit of its text.
 * `one` and `each` are the passages the project's own retriever returns for that question, without and
 * with company routing: [ticker, position in `letters`, section]. Run it again before changing any of them.
 */
export const TOWERS = [
  { ticker: 'AAPL', name: 'Apple', letters: 'CCCTTTTTTATUMFTBTFTTFTTTLAITTCVGFTTTTTGTTDvaOTCTM1$STOIILTTI2CSO4RLS2122A1tN222212SB2S31WUODEiCO' },
  { ticker: 'AMZN', name: 'Amazon', letters: 'TWOSI4BPCOd7TA8WOttIW1WOOdpWIWWC1WOWWIAFOWWOCIW2WA2N1CTS2IIFYOW4WIWA$141$$UD6Ab45TWDC4PLIDM519F8F515b1P1Y38I53a1So7IST312161ACN9583ETBsOB' },
  { ticker: 'GOOGL', name: 'Alphabet', letters: 'O3G4HcGsAFWOO9IWOWWWW1rDRIMCWWWO1WACCWFWPVWWOTOAfO2BA2CPI2IIGdFCOGHYT$FTt3NTIFIWWIAOAWHW9A13O1BWGdATCNOItTWI5D6ATYGW612G2$TC43AATAI2FFI1WINA$$S20188A8$Eh1T' },
  { ticker: 'JPM', name: 'JPMorgan', letters: 'OTCJCSIHFHD4STJC6aTTcCl1p1A1HTr1wTAl1iTeMAACctdFtpmJtTnA2JSealTrTRddwJbMSTTN3j222220uu2uuuuuu20u22j202uuu2uuuuu0ujuu0uuu0uuu0u2s2s2suu22020u02220uu0u02u2u220uu202u222ju202uuuu00ujuuu022220uuuu2u0220u022uujuuu02u0u000uu2uuu000u2ju0022u00u222j2uuu2j200u0uj22suu0u2j20j22222220u20uj200200jjJGII3i41aaF1r31$41IT2CJFAO5bid6NtCAAFRIIMJ36JED$RTR6S$5d5SbSed0Uu2Ia5hAPDCC2ThTu$TTIcTMiICM8RARGT2RJbbRC1bSiT1P1TTaDLEdLNia4N3fU$bJCBC1R03cJTTRBRN1$7T1g2y6LT1iRdTPET$S76TPMLHCUT5eDTSK1T1ETbmR5IOTIarTTTTTTEJTUACaAJIRITTIFaCAJJWBAeDA97a11J5ETTsRTRFOVLVP11F2T5C4dTUBfYP1BC6731Y$532$$$RT5111TB41213n$115c2FATTCT12N726WL$de61G62CCJ$$IPbACC1PI1r1YFYOR2F51nR4HmA24S2$TTTOsFBLTTTc$F5D9T122cA3itR73$i28nFCE4ta2TC$$1$T2CTP$1CTMIMuOfTabC3dPTT2A2c733TAO22R1b41523O1A26$4JI1mY252T22NCSb22e4GN4f1TOCRS3Tt3II4T3$NmRFJ65TJ6P7IFCPY2T2hU28126ACCwIFJMCPNOPRSLUC' },
  { ticker: 'META', name: 'Meta', letters: 'OFOR7TSGHTT1CaRuttWurFOIIsFO1AWWWW2WOWRSOooofc2WO2AW2MTWOWWrWWWWT3WTOGTOAGIWWAWSISiWWWaIWC4TWTWIAIOO4ICmIIWFARmTuAWMOAOIOOIUJWBFKISW5iDwWMTYLYA6WIWON6LTWIWR9$RSS52AL$FPC7WIWMWHWHBsR$354B6WSW9D9FTFOFFWIRB222611OD1iAWF5OOU1R1KItWYiDwaIo1123B2TYFFWYDELR' },
  { ticker: 'MSFT', name: 'Microsoft', letters: 'TUTPWMLOAEOPMCWWWDWMOTEMOKWCOOACTCICOSOTODWAOWOWOLCTHWWISTATIOBOWHBOMDFLTFWPMIDROR1IWWVCW$AOJIACMIMSoTNUAFRRJU4W2IEFLR1I$NII$DTWCTI6AIC1ID2PET1G2II9WAO5WAWWOIIIEWCCAED' },
  { ticker: 'NVDA', name: 'Nvidia', letters: 'ONIMAPOIIBIE7TWOPOII1CNAATCdWRIcWWTD1URfIIaWTWBaOWC2OiWTC2oR2GGSIIIIOFEISIAWIWIS3WFO3RROO33TWTMATWC04G4ICC1AISCIT' },
  { ticker: 'TSLA', name: 'Tesla', letters: 'OO2C3DWIASSPWIASEHTwYW1MWOTIvWGWWFOWWTI1TMOW2OW2WI2IW2AIWR2IICAOWMTTI3ACEC3RAWSSFI36A13E52SL4DCFIC4A4A42B1$1WW9ADA4SW2WE5CSFNNA3DAIWLt1111IITiO$3117I2W$ON71CSm5fS13812OA4N18O8fO9CC493EURA' },
];

/** Three questions from the project's evaluation set. */
export const QUESTIONS = [
  {
    label: 'China rules',
    text: 'Which tech companies disclose exposure to China-related regulatory risk?',
    one: [['NVDA', 71, 'Risk factors'], ['NVDA', 40, 'Risk factors'], ['NVDA', 60, 'Risk factors'], ['TSLA', 55, 'Risk factors'], ['NVDA', 21, 'Business']],
    each: [['AAPL', 34, 'Risk factors'], ['MSFT', 51, 'Risk factors'], ['AMZN', 11, 'Risk factors'], ['GOOGL', 27, 'Risk factors'], ['TSLA', 55, 'Risk factors'], ['JPM', 53, 'Risk factors'], ['NVDA', 71, 'Risk factors'], ['META', 118, 'Legal proceedings']],
    before: 'Four of its five passages came from Nvidia. Six companies never got a look.',
    after: 'One passage from every company, so all eight can be in the answer.',
  },
  {
    label: 'R&D spending',
    text: 'Compare the R&D spending of Apple and Microsoft for the most recent fiscal year.',
    one: [['MSFT', 159, 'Financial statements'], ['AAPL', 47, 'Management’s discussion'], ['TSLA', 88, 'Management’s discussion'], ['AAPL', 61, 'Financial statements'], ['TSLA', 73, 'Management’s discussion']],
    each: [['AAPL', 47, 'Management’s discussion'], ['AAPL', 86, 'Financial statements'], ['AAPL', 27, 'Risk factors'], ['MSFT', 159, 'Financial statements'], ['MSFT', 80, 'Management’s discussion'], ['MSFT', 13, 'Business']],
    before: 'Two of its five passages were about Tesla, and nobody asked about Tesla.',
    after: 'Three passages from Apple, three from Microsoft, and nothing else.',
  },
  {
    label: 'Share buybacks',
    text: 'What stock repurchase programmes are active across the eight companies?',
    one: [['AAPL', 45, 'Market for the stock'], ['META', 72, 'Risk factors'], ['GOOGL', 74, 'Management’s discussion'], ['AMZN', 116, 'Financial statements'], ['AAPL', 53, 'Management’s discussion']],
    each: [['AAPL', 45, 'Market for the stock'], ['MSFT', 68, 'Market for the stock'], ['AMZN', 116, 'Financial statements'], ['GOOGL', 137, 'Financial statements'], ['TSLA', 66, 'Market for the stock'], ['JPM', 739, 'Annual report'], ['NVDA', 105, 'Management’s discussion'], ['META', 168, 'Management’s discussion']],
    before: 'Five passages from four companies. The other four were left out.',
    after: 'One passage from each of the eight.',
  },
];
