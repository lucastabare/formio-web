import { createTheme } from '@mui/material/styles'
import type {} from '@mui/x-data-grid/themeAugmentation'
import { colores, degradadoPrincipal, degradadoPrincipalHover, radios } from './tokens'
import { familias } from './fuentes'

declare module '@mui/material/styles' {
  interface TypographyVariants {
    numero: React.CSSProperties
  }
  interface TypographyVariantsOptions {
    numero?: React.CSSProperties
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    numero: true
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    principal: true
  }
}

const foco = { outline: `2px solid ${colores.rojoHighlight}`, outlineOffset: 2 }

/** Tema único (solo oscuro) de la web. */
export const tema = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: colores.rojo, light: colores.rojoHighlight, dark: colores.rojoProfundo, contrastText: colores.texto },
    secondary: { main: colores.textoSecundario, contrastText: colores.fondo },
    error: { main: colores.rojoHighlight },
    warning: { main: colores.advertencia },
    success: { main: colores.exito },
    info: { main: colores.info },
    background: { default: colores.fondo, paper: colores.card },
    text: { primary: colores.texto, secondary: colores.textoSecundario, disabled: colores.textoDeshabilitado },
    divider: colores.borde,
    action: { hover: colores.superficieHover, selected: colores.rojoIndicador },
  },
  shape: { borderRadius: radios.control },
  spacing: 4,
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  typography: {
    fontFamily: familias.texto,
    fontSize: 14,
    h1: { fontFamily: familias.titulos, fontWeight: 700, fontSize: '2rem' },
    h2: { fontFamily: familias.titulos, fontWeight: 700, fontSize: '1.625rem' },
    h3: { fontFamily: familias.titulos, fontWeight: 600, fontSize: '1.375rem' },
    h4: { fontFamily: familias.titulos, fontWeight: 600, fontSize: '1.25rem' },
    h5: { fontFamily: familias.titulos, fontWeight: 600, fontSize: '1.125rem' },
    h6: { fontFamily: familias.titulos, fontWeight: 600, fontSize: '1rem' },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    numero: { fontFamily: familias.numeros, fontVariantNumeric: 'tabular-nums' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: colores.fondo },
        '*:focus-visible': foco,
        '::selection': { backgroundColor: colores.rojoProfundo },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${colores.borde}` } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: radios.card, backgroundColor: colores.card } },
    },
    MuiCardContent: { styleOverrides: { root: { padding: 24, '&:last-child': { paddingBottom: 24 } } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: radios.control, minHeight: 44, paddingInline: 16 } },
      variants: [
        {
          props: { variant: 'principal' },
          style: {
            background: degradadoPrincipal,
            color: colores.texto,
            '&:hover': { background: degradadoPrincipalHover },
            '&.Mui-disabled': { background: colores.superficie, color: colores.textoDeshabilitado },
          },
        },
      ],
    },
    MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44, borderRadius: radios.control } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radios.control,
          backgroundColor: colores.superficie,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colores.borde },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colores.textoDeshabilitado },
        },
      },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiFormControl: { defaultProps: { fullWidth: true } },
    MuiChip: { styleOverrides: { root: { borderRadius: radios.control, fontWeight: 500 } } },
    MuiTooltip: { defaultProps: { arrow: true } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: radios.card, backgroundColor: colores.card } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 48 } } },
    MuiTabs: { styleOverrides: { indicator: { backgroundColor: colores.rojo, height: 3 } } },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: colores.card, borderRight: `1px solid ${colores.borde}` } } },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: `1px solid ${colores.borde}`,
          borderRadius: radios.card,
          backgroundColor: colores.card,
          '--DataGrid-containerBackground': colores.card,
          '& .MuiDataGrid-row': { cursor: 'pointer' },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': { outline: 'none' },
          '& .MuiDataGrid-cell:focus-visible, & .MuiDataGrid-columnHeader:focus-visible': foco,
        },
      },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: colores.superficie } } },
  },
})
