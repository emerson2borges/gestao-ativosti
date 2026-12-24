-- ============================================
-- V7__add_insumo_id_subativos.sql
-- Vincula subativos internos opcionalmente ao estoque de insumos
-- para baixa automática na instalação e devolução opcional na remoção
-- ============================================

ALTER TABLE SUBATIVOS_INTERNO
ADD COLUMN IF NOT EXISTS insumo_id BIGINT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_subativo_insumo'
    ) THEN
        ALTER TABLE SUBATIVOS_INTERNO
        ADD CONSTRAINT fk_subativo_insumo
        FOREIGN KEY (insumo_id) REFERENCES ESTOQUE_INSUMOS(id);
    END IF;
END $$;
