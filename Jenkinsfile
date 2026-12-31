def REGISTRY = 'mcr.microsoft.com'
def IMAGE_TAG = 'playwright:v1.65.1-noble'

pipeline {
    agent {
        docker {
            image "${REGISTRY}/${IMAGE_TAG}"
            args '--init --ipc=host -u root'
        }
    }

    parameters {
        choice(name: 'ENVIRONMENT', choices: ['qa'], description: 'Target environment') 
        choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit', 'all'], description: 'Browser to run')
        string(name: 'GREP_TAG', defaultValue: '', description: 'Optional test tag to run (e.g., @smoke)')
    }

    options {
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timestamps()
        ansiColor('xterm')
    }

    environment {
        CI = 'true'
        TEST_ENV = "${params.ENVIRONMENT}"
        WORKERS = '4'
        ORANGEHRM = credentials('orangehrm-credentials')
        ORANGEHRM_LOGIN_URL = credentials('orangehrm-login-url')
    }

    stages {
        stage('Validate Parameters') { 
            steps { 
                script { 
                    def allowedEnvs = ['qa'] 
                    def allowedBrowsers = ['chromium', 'firefox', 'webkit', 'all'] 
                    def cleanTag = (params.GREP_TAG ?: '').trim() 

                    if (!allowedEnvs.contains(params.ENVIRONMENT)) { 
                        error("Unsupported environment: ${params.ENVIRONMENT}") 
                    } 
                    if (!allowedBrowsers.contains(params.BROWSER)) { 
                        error("Unsupported browser: ${params.BROWSER}") 
                    } 
                    if (cleanTag && !(cleanTag ==~ /^@[a-zA-Z0-9_-]+$/)) { 
                        error('GREP_TAG must look like @smoke or @regression.') 
                    } 
                } 
            } 
        } 

        stage('Clean Workspace') {
            steps {
                sh 'rm -rf test-results playwright-report blob-report'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    node -v
                    npm -v
                    npm ci
                '''
            }
        }

        stage('Type Check') {
            steps {
                sh 'npx tsc --noEmit'
            }
        }

        stage('Run Playwright Tests') {
            steps {
                withEnv([ 
                    "TARGET_BROWSER=${params.BROWSER}", 
                    "VALIDATED_GREP=${(params.GREP_TAG ?: '').trim()}" 
                ]) { 
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                        sh '''
                            if [ "$TARGET_BROWSER" = "all" ] && [ -z "$VALIDATED_GREP" ]; then
                                npx playwright test --workers="$WORKERS"
                            elif [ "$TARGET_BROWSER" = "all" ]; then
                                npx playwright test --workers="$WORKERS" --grep "$VALIDATED_GREP"
                            elif [ -z "$VALIDATED_GREP" ]; then
                                npx playwright test --workers="$WORKERS" --project="$TARGET_BROWSER"
                            else
                                npx playwright test --workers="$WORKERS" --project="$TARGET_BROWSER" --grep "$VALIDATED_GREP"
                            fi
                        ''' 
                    }
                } 
            }

            post {
                always {
                    junit allowEmptyResults: true, testResults: 'test-results/junit-report.xml'

                    publishHTML(target: [
                        allowMissing: true,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'playwright-report',
                        reportFiles: 'index.html',
                        reportName: 'Playwright HTML Report'
                    ])

                    archiveArtifacts artifacts: 'test-results/**/*', allowEmptyArchive: true
                }
                cleanup {
                    sh 'chmod -R 777 test-results playwright-report || true'
                }
            }
        }
    }
}