@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Apache Maven Wrapper startup batch script, version 3.2.0
@REM
@REM Optional ENV vars
@REM -----------------
@REM   JAVA_HOME - location of a JDK home dir, required when type is not installed
@REM   MVNW_REPOURL - repo url base for downloading maven distribution
@REM   MVNW_USERNAME/MVNW_PASSWORD - user and password for downloading maven
@REM   MVNW_VERBOSE - true: enable verbose log; others: silence the output
@REM ----------------------------------------------------------------------------

@IF "%__MVNW_ARG0_NAME__%"=="" (SET "BASE_DIR=%~dp0") ELSE SET "BASE_DIR=%__MVNW_ARG0_NAME__%"

@SET MAVEN_PROJECTBASEDIR=%MAVEN_BASEDIR%
@IF NOT "%MAVEN_PROJECTBASEDIR%"=="" GOTO endDetectBaseDir

@SET EXEC_DIR=%CD%
@SET WD=%EXEC_DIR%
:findBaseDir
IF EXIST "%WD%\%WRAPPER_LAUNCHER%\.." (
  SET "MAVEN_PROJECTBASEDIR=%WD%"
  GOTO endDetectBaseDir
)
IF "%WD%"=="%WD:~0,3%" GOTO baseDirFailed
SET "WD=%WD:~0,-1%"
FOR %%i IN ("%WD%") DO SET "WD=%%~dpi"
IF "%WD%"=="%EXEC_DIR%" GOTO baseDirFailed
GOTO findBaseDir

:baseDirFailed
SET "MAVEN_PROJECTBASEDIR=%EXEC_DIR%"
GOTO endDetectBaseDir

:endDetectBaseDir
IF NOT "%MVNW_VERBOSE%"=="true" @ECHO OFF

@REM Detect target version
SET "MAVEN_WRAPPER_PROPERTIES_FILE=%~dp0.mvn\wrapper\maven-wrapper.properties"
SET "MAVEN_WRAPPER_JAR=%~dp0.mvn\wrapper\maven-wrapper.jar"

@REM Parse distributionUrl from properties
FOR /F "usebackq tokens=1,* delims==" %%A IN ("%MAVEN_WRAPPER_PROPERTIES_FILE%") DO (
  IF "%%A"=="distributionUrl" SET "DISTRIBUTION_URL=%%B"
  IF "%%A"=="wrapperUrl"      SET "WRAPPER_URL=%%B"
)

@REM Find JAVA_HOME / java command
IF NOT "%JAVA_HOME%"=="" (
  IF EXIST "%JAVA_HOME%\bin\java.exe" SET "JAVACMD=%JAVA_HOME%\bin\java.exe"
)
IF "%JAVACMD%"=="" SET "JAVACMD=java"

@REM Download wrapper jar if absent
IF EXIST "%MAVEN_WRAPPER_JAR%" GOTO runWrapper

IF "%WRAPPER_URL%"=="" SET "WRAPPER_URL=https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar"

"%JAVACMD%" -version >NUL 2>&1
IF %ERRORLEVEL% NEQ 0 (
  ECHO ERROR: JAVA_HOME is not set and java is not found on PATH. >&2
  EXIT /B 1
)

@REM Attempt download via PowerShell (available on Windows 7+)
powershell -Command "(New-Object Net.WebClient).DownloadFile('%WRAPPER_URL%', '%MAVEN_WRAPPER_JAR%')" >NUL 2>&1
IF %ERRORLEVEL% EQU 0 GOTO runWrapper

ECHO WARNING: Could not download maven-wrapper.jar — falling back to system Maven. >&2
GOTO runSystemMaven

:runWrapper
"%JAVACMD%" ^
  %MAVEN_OPTS% ^
  %MAVEN_DEBUG_OPTS% ^
  "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" ^
  -classpath "%MAVEN_WRAPPER_JAR%" ^
  org.apache.maven.wrapper.MavenWrapperMain ^
  %*
IF %ERRORLEVEL% NEQ 0 EXIT /B %ERRORLEVEL%
GOTO :EOF

:runSystemMaven
mvn %*
IF %ERRORLEVEL% NEQ 0 EXIT /B %ERRORLEVEL%
GOTO :EOF
