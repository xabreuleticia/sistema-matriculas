param([switch]$ConfirmLoad)

$ErrorActionPreference = 'Stop'

$baseUrl = 'http://localhost:8080/api'
$semestreNome = '2027/1'
$quantidadeAlunos = 100
$demoPassword = 'Demo2026!'

function Read-SecretText([string]$Prompt) {
    $secure = Read-Host -Prompt $Prompt -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
}

function Invoke-Api {
    param(
        [Parameter(Mandatory)][string]$Path,
        [string]$Method = 'GET',
        [PSCredential]$Credential = $script:adminCredential,
        $Data = $null
    )

    $params = @{
        Uri = "$script:baseUrl$Path"
        Method = $Method
        ContentType = 'application/json; charset=utf-8'
        TimeoutSec = 20
    }

    if ($null -ne $Credential) {
        # O login do frontend usa HTTP Basic com UTF-8. Monte o mesmo header
        # explicitamente para evitar diferenças de codificacao do PowerShell.
        $plainPassword = $Credential.GetNetworkCredential().Password
        $authBytes = [Text.Encoding]::UTF8.GetBytes("$($Credential.UserName):$plainPassword")
        $params.Headers = @{ Authorization = "Basic $([Convert]::ToBase64String($authBytes))" }
        $plainPassword = $null
    }

    if ($null -ne $Data) {
        $json = ConvertTo-Json -InputObject $Data -Depth 10 -Compress
        $params.Body = [Text.Encoding]::UTF8.GetBytes($json)
    }

    Invoke-RestMethod @params
}

Write-Host 'Sistema de Matrículas - carga de dados fictícios' -ForegroundColor Cyan
Write-Host 'Serão preparados 5 cursos, 10 professores, 100 alunos e 30 disciplinas.'
Write-Host 'Cada aluno terá 4 matrículas obrigatórias e 2 optativas (600 matrículas no total).'
Write-Host 'As contas fictícias usarão a senha temporária de demonstração definida neste script.'
if (-not $ConfirmLoad) {
    Write-Host 'A carga só começa depois de digitar CRIAR.' -ForegroundColor Yellow
    $confirmacao = Read-Host 'Digite CRIAR para continuar'
    if ($confirmacao -cne 'CRIAR') {
        Write-Host 'Nenhum dado foi alterado.' -ForegroundColor Yellow
        exit 0
    }
}

$adminPassword = Read-SecretText 'Senha usada no login do sistema com o usuario secretaria'
if ([string]::IsNullOrWhiteSpace($adminPassword)) {
    throw 'A senha da secretaria precisa ser preenchida.'
}

$adminSecurePassword = ConvertTo-SecureString $adminPassword -AsPlainText -Force
$script:adminCredential = [PSCredential]::new('secretaria', $adminSecurePassword)
try {
    $identity = Invoke-Api -Path '/auth/login' -Credential $script:adminCredential
    if ($identity.perfil -ne 'SECRETARIA') {
        throw 'O login informado nao pertence a uma conta da secretaria.'
    }
    $courses = @(Invoke-Api -Path '/secretaria/cursos' -Credential $script:adminCredential)
} catch {
    $statusCode = 0
    if ($null -ne $_.Exception.Response -and $null -ne $_.Exception.Response.StatusCode) {
        $statusCode = [int]$_.Exception.Response.StatusCode
    }
    if ($statusCode -eq 401) {
        throw 'O login secretaria foi rejeitado (401). Use exatamente a senha que funciona na tela de login do sistema. Nenhum dado foi criado.'
    }
    if ($statusCode -eq 403) {
        throw 'O usuario autenticou, mas nao tem perfil SECRETARIA (403). Nenhum dado foi criado.'
    }
    if ($_.Exception.Message -like '*nao pertence a uma conta*') { throw }
    throw "Nao foi possivel autenticar na API em $script:baseUrl. Confirme que o backend e o MongoDB estao disponiveis. Detalhe: $($_.Exception.Message)"
}
$adminPassword = $null
$adminSecurePassword = $null
Write-Host 'Acesso da secretaria confirmado.' -ForegroundColor Green

$demoSecurePassword = ConvertTo-SecureString $demoPassword -AsPlainText -Force

$courseSpecs = @(
    @{ name = 'Engenharia de Software'; credits = 200; mandatory = @('Algoritmos e Programação', 'Banco de Dados', 'Engenharia de Requisitos', 'Desenvolvimento Web'); elective = @('Interação Humano-Computador', 'Inteligência Artificial') },
    @{ name = 'Ciência da Computação'; credits = 200; mandatory = @('Estruturas de Dados', 'Matemática Discreta', 'Sistemas Operacionais', 'Redes de Computadores'); elective = @('Inteligência Artificial Aplicada', 'Segurança da Informação') },
    @{ name = 'Sistemas de Informação'; credits = 200; mandatory = @('Análise de Sistemas', 'Gestão de Tecnologia', 'Banco de Dados II', 'Projeto de Sistemas'); elective = @('Experiência do Usuário', 'Empreendedorismo Digital') },
    @{ name = 'Administração'; credits = 160; mandatory = @('Contabilidade', 'Gestão Estratégica', 'Marketing', 'Fundamentos de Economia'); elective = @('Estatística Aplicada', 'Empreendedorismo') },
    @{ name = 'Direito'; credits = 240; mandatory = @('Direito Constitucional', 'Direito Civil', 'Direito Penal', 'Direito Administrativo'); elective = @('Direitos Humanos', 'Processo Civil') }
)

foreach ($spec in $courseSpecs) {
    $course = $courses | Where-Object { $_.nome -eq $spec.name } | Select-Object -First 1
    if (-not $course) {
        $course = Invoke-Api -Path '/secretaria/cursos' -Method POST -Data @{ nome = $spec.name; creditos = $spec.credits }
        $courses += $course
    }
    $spec.id = $course.id
}

$teacherSpecs = @()
for ($i = 1; $i -le 10; $i++) {
    $teacherSpecs += @{ name = ('Professor Demonstração {0:D2}' -f $i); login = ('professor{0:D2}' -f $i) }
}

$users = @(Invoke-Api -Path '/secretaria/usuarios')
foreach ($teacher in $teacherSpecs) {
    $user = $users | Where-Object { $_.login -eq $teacher.login } | Select-Object -First 1
    if ($user -and $user.perfil -ne 'PROFESSOR') { throw "O login $($teacher.login) já existe com outro perfil." }
    if (-not $user) {
        $user = Invoke-Api -Path '/secretaria/usuarios' -Method POST -Data @{ nome = $teacher.name; login = $teacher.login; senha = $demoPassword; perfil = 'PROFESSOR' }
        $users += $user
    } else {
        $user = Invoke-Api -Path "/secretaria/usuarios/$($user.id)" -Method PUT -Data @{ nome = $teacher.name; senha = $demoPassword }
    }
    $teacher.id = $user.id
}

$studentSpecs = @()
for ($i = 1; $i -le $quantidadeAlunos; $i++) {
    $studentSpecs += @{ name = ('Aluno Demonstração {0:D3}' -f $i); login = ('aluno{0:D3}' -f $i) }
}

foreach ($student in $studentSpecs) {
    $user = $users | Where-Object { $_.login -eq $student.login } | Select-Object -First 1
    if ($user -and $user.perfil -ne 'ALUNO') { throw "O login $($student.login) já existe com outro perfil." }
    if (-not $user) {
        $user = Invoke-Api -Path '/secretaria/usuarios' -Method POST -Data @{ nome = $student.name; login = $student.login; senha = $demoPassword; perfil = 'ALUNO' }
        $users += $user
    } else {
        $user = Invoke-Api -Path "/secretaria/usuarios/$($user.id)" -Method PUT -Data @{ nome = $student.name; senha = $demoPassword }
    }
}

$today = (Get-Date).Date
$semesters = @(Invoke-Api -Path '/secretaria/semestres')
$semester = $semesters | Where-Object { $_.nome -eq $semestreNome } | Select-Object -First 1
if (-not $semester) {
    $semester = Invoke-Api -Path '/secretaria/semestres' -Method POST -Data @{
        nome = $semestreNome
        inicioMatriculas = $today.AddDays(-1).ToString('yyyy-MM-dd')
        fimMatriculas = $today.AddDays(30).ToString('yyyy-MM-dd')
    }
} else {
    $start = [datetime]::ParseExact([string]$semester.inicioMatriculas, 'yyyy-MM-dd', $null)
    $end = [datetime]::ParseExact([string]$semester.fimMatriculas, 'yyyy-MM-dd', $null)
    if ($semester.encerrado -or $today -lt $start.Date -or $today -gt $end.Date) {
        throw "O semestre $semestreNome existe, mas não está aberto para matrículas. Nenhuma matrícula foi criada."
    }
}

$disciplineSpecs = @()
for ($courseIndex = 0; $courseIndex -lt $courseSpecs.Count; $courseIndex++) {
    $course = $courseSpecs[$courseIndex]
    $teacherA = $teacherSpecs[$courseIndex * 2]
    $teacherB = $teacherSpecs[$courseIndex * 2 + 1]
    for ($j = 0; $j -lt 4; $j++) {
        $disciplineSpecs += @{ name = $course.mandatory[$j]; courseId = $course.id; teacherId = $(if ($j % 2 -eq 0) { $teacherA.id } else { $teacherB.id }) }
    }
    for ($j = 0; $j -lt 2; $j++) {
        $disciplineSpecs += @{ name = $course.elective[$j]; courseId = $course.id; teacherId = $(if ($j % 2 -eq 0) { $teacherA.id } else { $teacherB.id }) }
    }
}

$disciplines = @(Invoke-Api -Path '/secretaria/disciplinas')
foreach ($spec in $disciplineSpecs) {
    $discipline = $disciplines | Where-Object { $_.nome -eq $spec.name -and $_.cursoId -eq $spec.courseId -and $_.semestreId -eq $semester.id } | Select-Object -First 1
    if (-not $discipline) {
        $discipline = Invoke-Api -Path '/secretaria/disciplinas' -Method POST -Data @{ nome = $spec.name; cursoId = $spec.courseId; semestreId = $semester.id; professorId = $spec.teacherId }
        $disciplines += $discipline
    }
    $spec.id = $discipline.id
}

$matriculasPreparadas = 0
for ($i = 0; $i -lt $studentSpecs.Count; $i++) {
    $courseIndex = $i % $courseSpecs.Count
    $student = $studentSpecs[$i]
    $studentCredential = [PSCredential]::new($student.login, $demoSecurePassword)
    $myEnrollments = @(Invoke-Api -Path '/aluno/matriculas' -Credential $studentCredential)

    $courseDisciplineSpecs = @($disciplineSpecs | Where-Object { $_.courseId -eq $courseSpecs[$courseIndex].id })
    for ($j = 0; $j -lt $courseDisciplineSpecs.Count; $j++) {
        $spec = $courseDisciplineSpecs[$j]
        $exists = $myEnrollments | Where-Object { $_.disciplinaId -eq $spec.id } | Select-Object -First 1
        if (-not $exists) {
            $type = if ($j -lt 4) { 'OBRIGATORIA' } else { 'OPTATIVA' }
            $null = Invoke-Api -Path '/aluno/matriculas' -Method POST -Credential $studentCredential -Data @{ disciplinaId = $spec.id; tipo = $type }
        }
        $matriculasPreparadas++
    }
    if (($i + 1) % 10 -eq 0) { Write-Host "Processados $($i + 1) de $($studentSpecs.Count) alunos..." -ForegroundColor DarkCyan }
}

$usersFinal = @(Invoke-Api -Path '/secretaria/usuarios')
$coursesFinal = @(Invoke-Api -Path '/secretaria/cursos')
$disciplinesFinal = @(Invoke-Api -Path '/secretaria/disciplinas')
$chargesFinal = @(Invoke-Api -Path '/secretaria/cobrancas')
$matriculasEsperadas = $quantidadeAlunos * 6
if ($matriculasPreparadas -ne $matriculasEsperadas) {
    throw "Carga incompleta: $matriculasPreparadas de $matriculasEsperadas matriculas foram encontradas para as contas de demonstracao."
}

Write-Host ''
Write-Host 'Carga concluída.' -ForegroundColor Green
Write-Host "Usuários cadastrados no banco: $($usersFinal.Count)"
Write-Host "Cursos cadastrados no banco: $($coursesFinal.Count)"
Write-Host "Disciplinas cadastradas no banco: $($disciplinesFinal.Count)"
Write-Host "Registros de cobrança: $($chargesFinal.Count)"
Write-Host "Matriculas de demonstracao conferidas: $matriculasPreparadas de $matriculasEsperadas"
Write-Host 'Contas de professores: professor01 a professor10'
Write-Host 'Contas de alunos: aluno001 a aluno100'
Write-Host "Senha temporaria das contas ficticias: $demoPassword"
Write-Host 'Não encerre o semestre antes da apresentação: isso fecha as matrículas.' -ForegroundColor Yellow
$demoPassword = $null
$demoSecurePassword = $null
