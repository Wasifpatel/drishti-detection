from setuptools import setup, find_packages
from typing import List


def get_requirements(file_path:str) -> List[str]:

    requirements = []

    with open(file_path, 'r') as file:
        requirements = file.readlines()
        requirements = [req.replace('\n', '') for req in requirements]

    return requirements

setup(
    name='drishti_backend',
    version='1.0.0',
    packages=find_packages(),
    install_requires=get_requirements('requirements.txt')
)