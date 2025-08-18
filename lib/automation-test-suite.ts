import { createClient } from "@/lib/supabase/client"
import { AutomationEngine } from "./automation-engine"
import { AutomationAuditSystem } from "./automation-audit-system"

export class AutomationTestSuite {
  private supabase = createClient()
  private engine = new AutomationEngine()
  private audit = new AutomationAuditSystem()

  // Test data generators
  private generateTestCaixaData() {
    return {
      id: `test-caixa-${Date.now()}`,
      tipo: "entrada" as const,
      valor: 100.0,
      descricao: "Test automation entry",
      categoria: "vendas",
      data: new Date().toISOString(),
      user_id: "test-user",
    }
  }

  private generateTestEstoqueData() {
    return {
      id: `test-estoque-${Date.now()}`,
      nome: "Test Product",
      quantidade: 10,
      preco_unitario: 50.0,
      categoria: "test",
      user_id: "test-user",
    }
  }

  private generateTestClienteData() {
    return {
      id: `test-cliente-${Date.now()}`,
      nome: "Test Client",
      email: "test@example.com",
      telefone: "123456789",
      user_id: "test-user",
    }
  }

  // Individual rule tests
  async testCaixaToEstoqueRule() {
    console.log("[v0] Testing Caixa → Estoque automation rule...")

    const testData = this.generateTestCaixaData()
    testData.categoria = "compra_estoque"
    testData.produto_id = "test-product-1"
    testData.quantidade = 5

    try {
      await this.engine.processTrigger("caixa", "create", testData)

      // Verify estoque record was created
      const { data: estoqueRecords } = await this.supabase
        .from("estoque_transactions")
        .select("*")
        .eq("origem_id", testData.id)
        .eq("origem_tipo", "caixa")

      return {
        success: estoqueRecords && estoqueRecords.length > 0,
        message: estoqueRecords ? "Estoque record created successfully" : "No estoque record found",
        data: estoqueRecords,
      }
    } catch (error) {
      return {
        success: false,
        message: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        data: null,
      }
    }
  }

  async testEstoqueToCaixaRule() {
    console.log("[v0] Testing Estoque → Caixa automation rule...")

    const testData = this.generateTestEstoqueData()
    testData.tipo_movimentacao = "venda"
    testData.valor_total = 250.0

    try {
      await this.engine.processTrigger("estoque", "update", testData)

      // Verify caixa record was created
      const { data: caixaRecords } = await this.supabase
        .from("caixa_transactions")
        .select("*")
        .eq("origem_id", testData.id)
        .eq("origem_tipo", "estoque")

      return {
        success: caixaRecords && caixaRecords.length > 0,
        message: caixaRecords ? "Caixa record created successfully" : "No caixa record found",
        data: caixaRecords,
      }
    } catch (error) {
      return {
        success: false,
        message: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        data: null,
      }
    }
  }

  async testClienteToCaixaRule() {
    console.log("[v0] Testing Cliente → Caixa automation rule...")

    const testData = this.generateTestClienteData()
    testData.valor_compra = 150.0
    testData.tipo_transacao = "venda"

    try {
      await this.engine.processTrigger("clientes", "update", testData)

      // Verify caixa record was created
      const { data: caixaRecords } = await this.supabase
        .from("caixa_transactions")
        .select("*")
        .eq("origem_id", testData.id)
        .eq("origem_tipo", "clientes")

      return {
        success: caixaRecords && caixaRecords.length > 0,
        message: caixaRecords ? "Caixa record created successfully" : "No caixa record found",
        data: caixaRecords,
      }
    } catch (error) {
      return {
        success: false,
        message: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        data: null,
      }
    }
  }

  // Comprehensive test suite
  async runAllTests() {
    console.log("[v0] Starting comprehensive automation test suite...")

    const results = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      testResults: [] as any[],
    }

    // Test all major automation rules
    const tests = [
      { name: "Caixa → Estoque", test: () => this.testCaixaToEstoqueRule() },
      { name: "Estoque → Caixa", test: () => this.testEstoqueToCaixaRule() },
      { name: "Cliente → Caixa", test: () => this.testClienteToCaixaRule() },
    ]

    for (const test of tests) {
      results.totalTests++
      console.log(`[v0] Running test: ${test.name}`)

      try {
        const result = await test.test()
        results.testResults.push({
          name: test.name,
          ...result,
        })

        if (result.success) {
          results.passedTests++
          console.log(`[v0] ✅ ${test.name} passed`)
        } else {
          results.failedTests++
          console.log(`[v0] ❌ ${test.name} failed: ${result.message}`)
        }
      } catch (error) {
        results.failedTests++
        results.testResults.push({
          name: test.name,
          success: false,
          message: `Test execution error: ${error instanceof Error ? error.message : "Unknown error"}`,
          data: null,
        })
        console.log(`[v0] ❌ ${test.name} failed with exception`)
      }
    }

    // Test audit system
    await this.testAuditSystem(results)

    console.log("[v0] Test suite completed:", results)
    return results
  }

  private async testAuditSystem(results: any) {
    console.log("[v0] Testing audit system...")

    try {
      // Test audit logging
      await this.audit.logAutomationExecution({
        rule_id: "test-rule",
        trigger_module: "test",
        trigger_action: "create",
        trigger_data: { test: true },
        execution_status: "success",
        execution_time_ms: 100,
        created_records: [],
        error_details: null,
      })

      results.totalTests++
      results.passedTests++
      results.testResults.push({
        name: "Audit System",
        success: true,
        message: "Audit logging working correctly",
        data: null,
      })
      console.log("[v0] ✅ Audit system test passed")
    } catch (error) {
      results.totalTests++
      results.failedTests++
      results.testResults.push({
        name: "Audit System",
        success: false,
        message: `Audit system error: ${error instanceof Error ? error.message : "Unknown error"}`,
        data: null,
      })
      console.log("[v0] ❌ Audit system test failed")
    }
  }

  // Cleanup test data
  async cleanupTestData() {
    console.log("[v0] Cleaning up test data...")

    const tables = [
      "caixa_transactions",
      "estoque_transactions",
      "cliente_transactions",
      "automation_logs",
      "automation_audit_logs",
    ]

    for (const table of tables) {
      try {
        await this.supabase.from(table).delete().like("id", "test-%")

        console.log(`[v0] Cleaned up test data from ${table}`)
      } catch (error) {
        console.log(`[v0] Error cleaning ${table}:`, error)
      }
    }
  }

  // Performance tests
  async testPerformance() {
    console.log("[v0] Running performance tests...")

    const startTime = Date.now()
    const testData = this.generateTestCaixaData()

    try {
      await this.engine.processTrigger("caixa", "create", testData)
      const endTime = Date.now()
      const executionTime = endTime - startTime

      return {
        success: true,
        executionTime,
        message: `Automation executed in ${executionTime}ms`,
        performanceGrade: executionTime < 1000 ? "Excellent" : executionTime < 3000 ? "Good" : "Needs Improvement",
      }
    } catch (error) {
      return {
        success: false,
        executionTime: Date.now() - startTime,
        message: `Performance test failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        performanceGrade: "Failed",
      }
    }
  }
}
