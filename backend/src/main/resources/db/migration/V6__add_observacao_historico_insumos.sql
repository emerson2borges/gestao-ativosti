-- ============================================
-- V6__add_observacao_historico_insumos.sql
-- Adiciona campo de motivo/observação nas movimentações de insumos
-- ============================================

ALTER TABLE HISTORICO_INSUMOS
ADD COLUMN IF NOT EXISTS observacao VARCHAR(255) NULL;
