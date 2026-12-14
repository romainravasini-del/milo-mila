import uuid
from django.db import models


class Enseignant(models.Model):
    """Compte enseignant gérant une ou plusieurs classes."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email =models.EmailField(unique=True)
    nom=models.CharField(max_length=150)
    def __str__(self) -> str:
        return f"{self.nom} ({self.email})"


class Classe(models.Model):
    """Classe ou groupe d'élèves (ex: CP-A, ULIS)."""
    NIVEAU_CHOICES = [
        ("CP", "CP"),
        ("ULIS", "ULIS"),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enseignant = models.ForeignKey(Enseignant,
    on_delete=models.CASCADE,related_name="classes",)
    nom= models.CharField (max_length=100)
    niveau=models.CharField(max_length=10,choices=NIVEAU_CHOICES,default="CP")
    annee_scolaire=models.CharField(max_length=20,default="2026-2027")
    def __str__(self) -> str:
        return f"{self.nom} ({self.niveau})"


class ProfilEleve(models.Model):
    """Profil élève pseudonymisé (conforme RGPD)."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    classe = models.ForeignKey(
        Classe,
        on_delete=models.CASCADE,
        related_name="eleves",
    )
    pseudonyme=models.CharField(max_length=80, unique=True)
    mode_dys=models.BooleanField(default=False)
    avatar_config=models.JSONField(default=dict, blank=True)
    cree_le=models.DateTimeField(auto_now_add=True)
    def __str__(self) -> str:
        return self.pseudonyme


class Grapheme(models.Model):
    """Son / graphème du parcours CP (39 sons)."""

    PERIODE_CHOICES = [
        ("P1", "Période 1"),
        ("P2", "Période 2"),
        ("P3", "Période 3"),
        ("P4", "Période 4"),
        ("P5", "Période 5"),
    ]

    code=models.CharField(max_length=20, primary_key=True)
    ordre_progression=models.PositiveIntegerField(unique=True)
    periode=models.CharField(max_length=2, choices=PERIODE_CHOICES)
    phonetique=models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["ordre_progression"]

    def __str__(self) -> str:
        return f"{self.code} ({self.periode})"


class Competence(models.Model):
    """Compétence officielle Cycle 2."""

    id=models.CharField(max_length=50, primary_key=True)
    domaine=models.CharField(max_length=80)
    libelle=models.CharField(max_length=255)
    graphemes_requis=models.ManyToManyField(Grapheme, blank=True)

    def __str__(self) -> str:
        return f"[{self.domaine}] {self.libelle}"


class MaitriseGrapheme(models.Model):
    """État de maîtrise d'un graphème par un élève."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profil_eleve=models.ForeignKey(ProfilEleve, on_delete=models.CASCADE, related_name="maitrises")
    grapheme=models.ForeignKey(Grapheme, on_delete=models.CASCADE)
    maitrise=models.BooleanField(default=False)
    maitrise_le=models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["profil_eleve", "grapheme"],
                name="unique_maitrise_eleve_grapheme",
            )
        ]

    def __str__(self) -> str:
        etat = "maîtrisé" if self.maitrise else "en cours"
        return f"{self.profil_eleve} - {self.grapheme_id} ({etat})"
        


class EvaluationCompetence(models.Model):
    """Évaluation d'une compétence officielle pour un élève."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profil_eleve=models.ForeignKey(ProfilEleve, on_delete=models.CASCADE, related_name="evaluations")
    competence=models.ForeignKey(Competence, on_delete=models.CASCADE)
    niveau=models.CharField(max_length=30)
    evalue_le=models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["profil_eleve", "competence"],
                name="unique_eval_eleve_competence",
            )
        ]

    def __str__(self) -> str:
        return f"{self.profil_eleve} - {self.competence_id} : {self.niveau}"

class Session(models.Model):
    """Séance d'apprentissage regroupant les tentatives d'un élève."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profil_eleve=models.ForeignKey(ProfilEleve, on_delete=models.CASCADE, related_name="sessions")
    debut=models.DateTimeField(auto_now_add=True)
    fin=models.DateTimeField(null=True, blank=True)
    appareil=models.CharField(max_length=30, default="web")

    def __str__(self) -> str:
        return f"Session {self.profil_eleve} ({self.debut:%Y-%m-%d %H:%M})"


class LeconEtudeLangue(models.Model):
    """Leçon d'étude de la langue (importée depuis lessons_data.js)."""

    code=models.CharField(max_length=50, primary_key=True)
    niveau=models.CharField(max_length=10, default="cp")
    title=models.CharField(max_length=150)

    def __str__(self) -> str:
        return f"{self.title} ({self.niveau})"


class ExerciceQuete(models.Model):
    """Exercice / quête rattaché à une leçon."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    lecon=models.ForeignKey(LeconEtudeLangue, on_delete=models.CASCADE, related_name="exercices")
    name=models.CharField(max_length=150)
    instruction=models.TextField()
    sentence=models.JSONField(default=list)
    correct_indices=models.JSONField(default=list,blank=True)

    def __str__(self) -> str:
        return self.name


class Tentative(models.Model):
    """Tentative d'exercice réalisée par un élève au cours d'une session."""

    TYPE_CHOICES = [
        ("lecture", "Lecture"),
        ("ecriture", "Écriture"),
        ("quete", "Quête"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session=models.ForeignKey(Session, on_delete=models.CASCADE, related_name="tentatives")
    grapheme=models.ForeignKey(Grapheme, on_delete=models.SET_NULL, null=True, blank=True)
    exercice_quete=models.ForeignKey(ExerciceQuete, on_delete=models.SET_NULL, null=True, blank=True)
    type_tentative=models.CharField(max_length=20, choices=TYPE_CHOICES)
    reussite=models.BooleanField()
    duree_ms=models.PositiveIntegerField(default=0)
    horodatage=models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(grapheme__isnull=False)
                | models.Q(exercice_quete__isnull=False),
                name="tentative_a_au_moins_une_cible",
            )
        ]

    def __str__(self) -> str:
        cible = self.grapheme_id or self.exercice_quete or "sans cible"
        statut = "réussie" if self.reussite else "échouée"
        return f"{self.get_type_tentative_display()} - {cible} ({statut})"


class TentativeLecture(models.Model):
    """Détails d'une tentative de lecture (analyse Speech / confusions)."""

    tentative=models.OneToOneField(Tentative, on_delete=models.CASCADE, primary_key=True, related_name="detail_lecture")
    phrase_cible=models.TextField()
    transcription=models.TextField(blank=True)
    confusions_phonemiques=models.JSONField(default=list, blank=True)

    def __str__(self) -> str:
        return f"Lecture : {self.phrase_cible[:40]}"


class TentativeEcriture(models.Model):
    """Détails d'une tentative d'écriture (tracé Canvas x, y, t)."""

    tentative=models.OneToOneField(Tentative, on_delete=models.CASCADE, primary_key=True, related_name="detail_ecriture")
    points_xyt=models.JSONField(default=list)
    score_geometrique=models.FloatField(null=True, blank=True)

    def __str__(self) -> str:
        return f"Écriture : {len(self.points_xyt)} points (score={self.score_geometrique})"
