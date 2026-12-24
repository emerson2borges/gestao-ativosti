-- ============================================
-- V8__create_estoque_historico_subativos.sql
-- Separa o estoque e histórico de subativos (peças de hardware)
-- do estoque de insumos (material de consumo geral)
-- ============================================

CREATE TABLE IF NOT EXISTS ESTOQUE_SUBATIVOS (
    id BIGSERIAL PRIMARY KEY,
    ordem_compra_id BIGINT NULL,
    tipo_componente VARCHAR(50) NOT NULL,
    especificacao VARCHAR(150) NOT NULL,
    quantidade_total INT NOT NULL CHECK (quantidade_total >= 0),
    quantidade_disponivel INT NOT NULL CHECK (quantidade_disponivel >= 0),
    CONSTRAINT fk_estoque_subativo_oc FOREIGN KEY (ordem_compra_id) REFERENCES ORDENS_COMPRA(id)
);

CREATE TABLE IF NOT EXISTS HISTORICO_SUBATIVOS (
    id BIGSERIAL PRIMARY KEY,
    estoque_subativo_id BIGINT NOT NULL,
    ativo_id BIGINT NULL,
    tipo_movimentacao VARCHAR(20) NOT NULL,
    quantidade INT NOT NULL CHECK (quantidade > 0),
    chamado_glpi VARCHAR(20) NULL,
    observacao VARCHAR(255) NULL,
    data_movimentacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id BIGINT NOT NULL,
    CONSTRAINT fk_historico_subativo_estoque FOREIGN KEY (estoque_subativo_id) REFERENCES ESTOQUE_SUBATIVOS(id) ON DELETE CASCADE,
    CONSTRAINT fk_historico_subativo_ativo FOREIGN KEY (ativo_id) REFERENCES ATIVOS(id) ON DELETE SET NULL,
    CONSTRAINT fk_historico_subativo_usuario FOREIGN KEY (usuario_id) REFERENCES USUARIOS(id)
);

ALTER TABLE SUBATIVOS_INTERNO
ADD COLUMN IF NOT EXISTS estoque_subativo_id BIGINT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_subativo_estoque_subativo'
    ) THEN
        ALTER TABLE SUBATIVOS_INTERNO
        ADD CONSTRAINT fk_subativo_estoque_subativo
        FOREIGN KEY (estoque_subativo_id) REFERENCES ESTOQUE_SUBATIVOS(id);
    END IF;
END $$;
